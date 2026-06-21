const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie ID is required'],
    },
    theatreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: [true, 'Theatre ID is required'],
    },
    screenIndex: {
      type: Number,
      required: [true, 'Screen index is required'],
      min: 0,
    },
    date: {
      type: String, // YYYY-MM-DD format for easy querying
      required: [true, 'Date is required'],
    },
    time: {
      type: String, // HH:MM format (24hr)
      required: [true, 'Time is required'],
    },
    format: {
      type: String,
      enum: ['2D', '3D', 'IMAX', '4DX', 'IMAX 3D'],
      default: '2D',
    },
    // Map of seatId -> status ("available" | "occupied" | "locked")
    seatStatus: {
      type: Map,
      of: {
        type: String,
        enum: ['available', 'occupied', 'locked'],
      },
      default: new Map(),
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
  },
  { timestamps: true }
);

// Compound index for querying shows by movie and date
showSchema.index({ movieId: 1, date: 1 });
showSchema.index({ theatreId: 1, date: 1 });

module.exports = mongoose.model('Show', showSchema);
