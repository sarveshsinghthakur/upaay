import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface FavoriteMovie {
  _id: string;
  title: string;
  poster: string;
  rating: number;
  genre: string[];
}

interface FavoritesState {
  items: FavoriteMovie[];
}

const loadFavorites = (): FavoriteMovie[] => {
  try {
    const data = localStorage.getItem('favorites');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const initialState: FavoritesState = {
  items: loadFavorites(),
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite: (state, action: PayloadAction<FavoriteMovie>) => {
      const exists = state.items.find((m) => m._id === action.payload._id);
      if (exists) {
        state.items = state.items.filter((m) => m._id !== action.payload._id);
      } else {
        state.items.push(action.payload);
      }
      localStorage.setItem('favorites', JSON.stringify(state.items));
    },
    removeFavorite: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((m) => m._id !== action.payload);
      localStorage.setItem('favorites', JSON.stringify(state.items));
    },
  },
});

export const { toggleFavorite, removeFavorite } = favoritesSlice.actions;
export default favoritesSlice.reducer;
