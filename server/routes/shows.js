const express = require('express');
const Show = require('../models/Show');

const router = express.Router();

// @route   GET /api/shows/movie/:movieId
// @desc    Get shows for a movie, optionally filter by date
// @access  Public
router.get('/movie/:movieId', async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const { date } = req.query;
    const filter = { movieId };

    if (date) {
      filter.date = date; // Expected YYYY-MM-DD
    }

    const shows = await Show.find(filter)
      .populate('movieId', 'title poster format')
      .populate('theatreId', 'name location screens basePrice')
      .sort({ date: 1, time: 1 });

    res.json(shows);
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/shows/:id
// @desc    Get single show with full seat status map
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const show = await Show.findById(req.params.id)
      .populate('movieId')
      .populate('theatreId');

    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    res.json(show);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
