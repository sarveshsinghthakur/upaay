import { configureStore, combineReducers } from '@reduxjs/toolkit';
import bookingReducer from './bookingSlice';
import authReducer from './authSlice';
import favoritesReducer from './favoritesSlice';

const rootReducer = combineReducers({
  booking: bookingReducer,
  auth: authReducer,
  favorites: favoritesReducer,
});

const loadBookingState = () => {
  try {
    const serializedState = localStorage.getItem('bookingState');
    if (serializedState === null) return undefined;
    const parsed = JSON.parse(serializedState);
    // Ensure required structure exists to prevent crashes
    return {
      selectedMovie: parsed.selectedMovie || null,
      selectedTheatre: parsed.selectedTheatre || null,
      selectedShow: parsed.selectedShow || null,
      selectedDate: parsed.selectedDate || '',
      selectedTime: parsed.selectedTime || '',
      selectedFormat: parsed.selectedFormat || '',
      selectedSeats: Array.isArray(parsed.selectedSeats) ? parsed.selectedSeats : [],
      totalPrice: typeof parsed.totalPrice === 'number' ? parsed.totalPrice : 0,
    };
  } catch {
    return undefined;
  }
};

const saveBookingState = (state: ReturnType<typeof store.getState>) => {
  try {
    const bookingState = {
      selectedMovie: state.booking.selectedMovie,
      selectedTheatre: state.booking.selectedTheatre,
      selectedShow: state.booking.selectedShow,
      selectedDate: state.booking.selectedDate,
      selectedTime: state.booking.selectedTime,
      selectedFormat: state.booking.selectedFormat,
      selectedSeats: state.booking.selectedSeats,
      totalPrice: state.booking.totalPrice,
    };
    localStorage.setItem('bookingState', JSON.stringify(bookingState));
  } catch {
    // Ignore write errors
  }
};

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: {
    booking: loadBookingState(),
  },
});

store.subscribe(() => {
  saveBookingState(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
