const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
    },
    poster: {
      type: String,
      required: [true, 'Poster URL is required'],
    },
    banner: {
      type: String,
      required: [true, 'Banner URL is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    genre: {
      type: [String],
      required: [true, 'At least one genre is required'],
    },
    duration: {
      type: Number, // in minutes
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 0,
      max: 10,
    },
    formats: {
      type: [String],
      default: ['2D'],
      enum: ['2D', '3D', 'IMAX', '4DX', 'IMAX 3D'],
    },
    cast: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['now_showing', 'coming_soon'],
      required: [true, 'Status is required'],
    },
    releaseDate: {
      type: Date,
      required: [true, 'Release date is required'],
    },
  },
  { timestamps: true }
);

// Index for status-based queries
movieSchema.index({ status: 1 });

module.exports = mongoose.model('Movie', movieSchema);
