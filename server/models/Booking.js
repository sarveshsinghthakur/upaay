const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    showId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: [true, 'Show ID is required'],
    },
    seats: {
      type: [String],
      required: [true, 'At least one seat is required'],
      validate: {
        validator: function (v) {
          return v.length > 0;
        },
        message: 'Must book at least one seat',
      },
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: 0,
    },
    bookingFee: {
      type: Number,
      default: 30,
    },
    convenienceFee: {
      type: Number,
      default: 25,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
    paymentId: {
      type: String,
      default: null,
    },
    bookedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for user bookings
bookingSchema.index({ userId: 1, bookedAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
