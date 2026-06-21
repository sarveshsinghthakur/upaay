import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { selectMovie } from '../store/bookingSlice';
import { toggleFavorite } from '../store/favoritesSlice';
import { Heart, Star, Trash2 } from 'lucide-react';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  const handleMovieClick = (movie: typeof favorites[0]) => {
    dispatch(selectMovie(movie as any));
    navigate(`/movie/${movie._id}`);
  };

  const handleRemove = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    dispatch(toggleFavorite(favorites.find((m) => m._id === id)!));
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white">Saved Movies</h1>
              <p className="text-[10px] sm:text-xs text-white/30">{favorites.length} movie(s)</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {favorites.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-16 h-16 bg-white/[0.03] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Heart size={28} className="text-white/10" />
            </div>
            <p className="text-white/25 text-sm mb-1">No saved movies</p>
            <p className="text-white/15 text-xs">Movies you save will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {favorites.map((movie, index) => (
              <div
                key={movie._id}
                onClick={() => handleMovieClick(movie)}
                className="group cursor-pointer animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative overflow-hidden rounded-2xl mb-3 aspect-[2/3]">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://via.placeholder.com/300x450/111/333?text=${encodeURIComponent(movie.title.slice(0, 8))}`;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Rating */}
                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg">
                    <Star size={10} className="text-white fill-white" />
                    <span className="text-[10px] font-semibold">{movie.rating}</span>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={(e) => handleRemove(e, movie._id)}
                    className="absolute top-3 left-3 w-8 h-8 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-black/80"
                  >
                    <Trash2 size={14} className="text-white" />
                  </button>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="bg-white text-black px-4 py-2 rounded-full text-xs font-semibold">
                      View Details
                    </div>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-white group-hover:text-white/80 transition-colors line-clamp-1">
                  {movie.title}
                </h3>
                <p className="text-xs text-white/25 mt-1 line-clamp-1">
                  {movie.genre.slice(0, 2).join(' · ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
