import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Movie {
  _id: string;
  title: string;
  poster: string;
  banner: string;
  description: string;
  genre: string[];
  duration: number;
  rating: number;
  formats: string[];
  cast: string[];
  status: string;
  releaseDate: string;
}

interface Theatre {
  _id: string;
  name: string;
  location: { address: string; city: string; state: string };
  screens: { name: string }[];
  basePrice: number;
}

interface Show {
  _id: string;
  movieId: Movie;
  theatreId: Theatre;
  screenIndex: number;
  date: string;
  time: string;
  format: string;
  price: number;
  seatStatus: Record<string, string>;
}

interface BookingState {
  selectedMovie: Movie | null;
  selectedTheatre: Theatre | null;
  selectedShow: Show | null;
  selectedDate: string;
  selectedTime: string;
  selectedFormat: string;
  selectedSeats: string[];
  totalPrice: number;
}

const BOOKING_FEE = 30;
const CONVENIENCE_FEE = 25;
const MAX_SEATS = 10;

const initialState: BookingState = {
  selectedMovie: null,
  selectedTheatre: null,
  selectedShow: null,
  selectedDate: '',
  selectedTime: '',
  selectedFormat: '',
  selectedSeats: [],
  totalPrice: 0,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    selectMovie: (state, action: PayloadAction<Movie>) => {
      state.selectedMovie = action.payload;
    },
    selectTheatre: (state, action: PayloadAction<Theatre>) => {
      state.selectedTheatre = action.payload;
    },
    selectShow: (state, action: PayloadAction<Show>) => {
      state.selectedShow = action.payload;
      state.selectedDate = action.payload.date;
      state.selectedTime = action.payload.time;
      state.selectedFormat = action.payload.format;
    },
    selectDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
    selectTime: (state, action: PayloadAction<string>) => {
      state.selectedTime = action.payload;
    },
    selectFormat: (state, action: PayloadAction<string>) => {
      state.selectedFormat = action.payload;
    },
    toggleSeat: (state, action: PayloadAction<{ seatId: string; price: number }>) => {
      const { seatId, price } = action.payload;
      const index = state.selectedSeats.indexOf(seatId);
      if (index > -1) {
        state.selectedSeats.splice(index, 1);
      } else {
        if (state.selectedSeats.length >= MAX_SEATS) return;
        state.selectedSeats.push(seatId);
      }
      state.totalPrice = state.selectedSeats.length * price + BOOKING_FEE + CONVENIENCE_FEE;
    },
    removeSeat: (state, action: PayloadAction<{ seatId: string; price: number }>) => {
      const { seatId, price } = action.payload;
      state.selectedSeats = state.selectedSeats.filter((s) => s !== seatId);
      state.totalPrice = state.selectedSeats.length * price + BOOKING_FEE + CONVENIENCE_FEE;
    },
    clearSelection: (state) => {
      state.selectedMovie = null;
      state.selectedTheatre = null;
      state.selectedShow = null;
      state.selectedDate = '';
      state.selectedTime = '';
      state.selectedFormat = '';
      state.selectedSeats = [];
      state.totalPrice = 0;
    },
    clearSeats: (state) => {
      state.selectedSeats = [];
      state.totalPrice = 0;
    },
  },
});

export const {
  selectMovie,
  selectTheatre,
  selectShow,
  selectDate,
  selectTime,
  selectFormat,
  toggleSeat,
  removeSeat,
  clearSelection,
  clearSeats,
} = bookingSlice.actions;

export { BOOKING_FEE, CONVENIENCE_FEE, MAX_SEATS };
export default bookingSlice.reducer;
