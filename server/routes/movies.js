const express = require('express');
const Movie = require('../models/Movie');

const router = express.Router();

// @route   GET /api/movies
// @desc    Get all movies, optionally filter by status
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && ['now_showing', 'coming_soon'].includes(status)) {
      filter.status = status;
    }

    const movies = await Movie.find(filter).sort({ releaseDate: -1 });
    res.json(movies);
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/movies/:id
// @desc    Get single movie with full details
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.json(movie);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
