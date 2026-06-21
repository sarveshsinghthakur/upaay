const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Screen name is required'],
      trim: true,
    },
    seatLayout: {
      rows: {
        type: Number,
        default: 13, // A-M
      },
      columns: {
        type: Number,
        default: 12, // 1-12
      },
      // Array of all seat IDs for this screen
      seats: {
        type: [String],
        default: function () {
          const seats = [];
          for (let r = 0; r < 13; r++) {
            const rowLetter = String.fromCharCode(65 + r); // A-M
            for (let c = 1; c <= 12; c++) {
              seats.push(`${rowLetter}${c}`);
            }
          }
          return seats;
        },
      },
    },
  },
  { _id: false }
);

const theatreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Theatre name is required'],
      trim: true,
    },
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, default: '' },
    },
    screens: {
      type: [screenSchema],
      validate: {
        validator: function (v) {
          return v.length > 0;
        },
        message: 'Theatre must have at least one screen',
      },
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [50, 'Base price must be at least ₹50'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Theatre', theatreSchema);
