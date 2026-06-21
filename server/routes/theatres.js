const express = require('express');
const Theatre = require('../models/Theatre');

const router = express.Router();

// @route   GET /api/theatres
// @desc    Get all theatres
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const theatres = await Theatre.find();
    res.json(theatres);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
