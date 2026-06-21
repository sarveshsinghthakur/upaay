const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const auth = require('../middleware/auth');
const lockService = require('../services/lockService');

const router = express.Router();

const BOOKING_FEE = 30;
const CONVENIENCE_FEE = 25;

/**
 * Mock payment processor.
 * Simulates a 5% random failure rate.
 * Returns a paymentId on success, throws on failure.
 */
function processPayment(paymentDetails, amount) {
  return new Promise((resolve, reject) => {
    // Simulate processing delay
    setTimeout(() => {
      const random = Math.random();
      if (random < 0.05) {
        reject(new Error('Payment declined. Please try again.'));
      } else {
        const paymentId = `PAY_${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
        resolve(paymentId);
      }
    }, 100);
  });
}

// @route   POST /api/bookings
// @desc    Create a booking with distributed locking and ACID transaction
// @access  Private
router.post('/', auth, async (req, res, next) => {
  const { showId, seats, paymentDetails } = req.body;
  const lockValue = `${req.user._id}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  let locksAcquired = false;

  try {
    // ── Validation ──
    if (!showId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'showId and a non-empty seats array are required' });
    }

    if (seats.length > 10) {
      return res.status(400).json({ message: 'Cannot book more than 10 seats at once' });
    }

    if (!paymentDetails) {
      return res.status(400).json({ message: 'Payment details are required' });
    }

    // Validate seat ID format
    const seatPattern = /^[A-M]([1-9]|1[0-2])$/;
    for (const seat of seats) {
      if (!seatPattern.test(seat)) {
        return res.status(400).json({ message: `Invalid seat ID: ${seat}` });
      }
    }

    // Check for duplicate seats in request
    const uniqueSeats = [...new Set(seats)];
    if (uniqueSeats.length !== seats.length) {
      return res.status(400).json({ message: 'Duplicate seats in request' });
    }

    // ── Fetch show ──
    const show = await Show.findById(showId);
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    // ── Check seat availability (pre-lock check) ──
    for (const seatId of seats) {
      const status = show.seatStatus.get(seatId);
      if (status !== 'available') {
        return res.status(409).json({
          message: `Seat ${seatId} is not available (current status: ${status || 'unknown'})`,
        });
      }
    }

    // ── Acquire distributed locks on all seats ──
    const lockResult = await lockService.acquireMultipleLocks(showId, seats, lockValue);
    if (!lockResult.success) {
      return res.status(409).json({
        message: 'Could not lock all seats. Some may be held by another user.',
        failedSeats: lockResult.failedSeats,
      });
    }
    locksAcquired = true;

    // ── Calculate pricing ──
    const seatTotal = show.price * seats.length;
    const totalAmount = seatTotal + BOOKING_FEE + CONVENIENCE_FEE;

    // ── Process payment (mock) ──
    let paymentId;
    try {
      paymentId = await processPayment(paymentDetails, totalAmount);
    } catch (paymentError) {
      // Payment failed → release locks and abort
      await lockService.releaseMultipleLocks(showId, seats, lockValue);
      locksAcquired = false;
      return res.status(402).json({ message: paymentError.message });
    }

    // ── MongoDB Transaction for ACID booking ──
    const session = await mongoose.startSession();
    try {
      session.startTransaction();

      // Re-check seat availability within transaction
      const freshShow = await Show.findById(showId).session(session);
      if (!freshShow) {
        throw new Error('Show not found during transaction');
      }

      for (const seatId of seats) {
        const status = freshShow.seatStatus.get(seatId);
        if (status !== 'available') {
          throw new Error(`Seat ${seatId} became unavailable during booking`);
        }
      }

      // Mark seats as occupied
      for (const seatId of seats) {
        freshShow.seatStatus.set(seatId, 'occupied');
      }
      await freshShow.save({ session });

      // Create booking document
      const booking = await Booking.create(
        [
          {
            userId: req.user._id,
            showId,
            seats,
            totalAmount,
            bookingFee: BOOKING_FEE,
            convenienceFee: CONVENIENCE_FEE,
            status: 'confirmed',
            paymentId,
            bookedAt: new Date(),
          },
        ],
        { session }
      );

      await session.commitTransaction();

      // Release locks after successful commit
      await lockService.releaseMultipleLocks(showId, seats, lockValue);
      locksAcquired = false;

      // Populate for response
      const populatedBooking = await Booking.findById(booking[0]._id)
        .populate({
          path: 'showId',
          populate: [
            { path: 'movieId', select: 'title poster' },
            { path: 'theatreId', select: 'name location' },
          ],
        });

      res.status(201).json({
        message: 'Booking confirmed!',
        booking: populatedBooking,
      });
    } catch (txError) {
      await session.abortTransaction();
      throw txError;
    } finally {
      session.endSession();
    }
  } catch (error) {
    // Release locks if still held due to any error
    if (locksAcquired) {
      await lockService.releaseMultipleLocks(showId, seats, lockValue).catch(() => {});
    }
    next(error);
  }
});

// @route   GET /api/bookings
// @desc    Get all bookings for the logged-in user
// @access  Private
router.get('/', auth, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate({
        path: 'showId',
        populate: [
          { path: 'movieId', select: 'title poster genre duration' },
          { path: 'theatreId', select: 'name location' },
        ],
      })
      .sort({ bookedAt: -1 });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/bookings/:id/cancel
// @desc    Cancel a booking and release seats back to available
// @access  Private
router.patch('/:id/cancel', auth, async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const booking = await Booking.findById(req.params.id).session(session);
    if (!booking) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify the booking belongs to the current user
    if (booking.userId.toString() !== req.user._id.toString()) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    // Release seats back to available
    const show = await Show.findById(booking.showId).session(session);
    if (show) {
      for (const seatId of booking.seats) {
        show.seatStatus.set(seatId, 'available');
      }
      await show.save({ session });
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save({ session });

    await session.commitTransaction();
    session.endSession();

    const populatedBooking = await Booking.findById(booking._id)
      .populate({
        path: 'showId',
        populate: [
          { path: 'movieId', select: 'title poster' },
          { path: 'theatreId', select: 'name location' },
        ],
      });

    res.json({
      message: 'Booking cancelled successfully. Seats have been released.',
      booking: populatedBooking,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
});

module.exports = router;
