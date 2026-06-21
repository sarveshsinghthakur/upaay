import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { selectMovie } from '../store/bookingSlice';
import { toggleFavorite } from '../store/favoritesSlice';
import api from '../services/api';
import { ArrowLeft, Clock, Star, Calendar, Heart, Share2, Play } from 'lucide-react';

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

export default function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const movieFromStore = useSelector((state: RootState) => state.booking.selectedMovie);
  const favorites = useSelector((state: RootState) => state.favorites.items);
  const [movie, setMovie] = useState<Movie | null>(movieFromStore);
  const [loading, setLoading] = useState(!movieFromStore);

  useEffect(() => {
    if (!movieFromStore && id) {
      setLoading(true);
      api.get(`/movies/${id}`)
        .then((res) => {
          setMovie(res.data);
          dispatch(selectMovie(res.data));
        })
        .catch(() => navigate('/'))
        .finally(() => setLoading(false));
    }
  }, [id, movieFromStore, navigate, dispatch]);

  const isFavorited = movie ? favorites.some((m) => m._id === movie._id) : false;

  const handleFavorite = () => {
    if (!movie) return;
    dispatch(toggleFavorite({
      _id: movie._id,
      title: movie.title,
      poster: movie.poster,
      rating: movie.rating,
      genre: movie.genre,
    }));
  };

  if (loading || !movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Banner */}
      <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] overflow-hidden">
        <img
          src={movie.banner || movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://via.placeholder.com/800x500/111/333?text=${encodeURIComponent(movie.title.slice(0, 10))}`;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-4 sm:left-8 w-10 h-10 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <ArrowLeft size={18} className="text-white" />
        </button>

        {/* Action Buttons */}
        <div className="absolute top-6 right-4 sm:right-8 flex gap-2">
          <button
            onClick={handleFavorite}
            className="w-10 h-10 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <Heart size={18} className={isFavorited ? 'text-white fill-white' : 'text-white'} />
          </button>
          <button className="w-10 h-10 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
            <Share2 size={18} className="text-white" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Poster */}
          <div className="flex-shrink-0">
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-[140px] sm:w-[180px] lg:w-[200px] rounded-2xl shadow-2xl mx-auto sm:mx-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://via.placeholder.com/200x300/111/333?text=${encodeURIComponent(movie.title.slice(0, 8))}`;
              }}
            />
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left pt-2">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
              {movie.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <Star size={14} className="text-white fill-white" />
                <span className="text-sm font-semibold">{movie.rating}/10</span>
              </div>
              <div className="w-1 h-1 bg-white/20 rounded-full" />
              <div className="flex items-center gap-1.5">
                <Clock size={14} className="text-white/40" />
                <span className="text-sm text-white/50">{movie.duration} min</span>
              </div>
              <div className="w-1 h-1 bg-white/20 rounded-full" />
              <div className="flex items-center gap-1.5">
                <Calendar size={14} className="text-white/40" />
                <span className="text-sm text-white/50">
                  {new Date(movie.releaseDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {/* Formats */}
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
              {movie.formats.map((format) => (
                <span
                  key={format}
                  className="text-xs bg-white text-black px-3 py-1.5 rounded-lg font-semibold"
                >
                  {format}
                </span>
              ))}
            </div>

            {/* Genres */}
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
              {movie.genre.map((g) => (
                <span
                  key={g}
                  className="text-xs bg-white/[0.06] text-white/50 px-3 py-1.5 rounded-lg"
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Book Button */}
            {movie.status === 'now_showing' && (
              <button
                onClick={() => navigate(`/schedule/${movie._id}`)}
                className="mt-6 w-full sm:w-auto px-8 py-3.5 bg-white text-black font-semibold rounded-xl hover:bg-white/90 transition-colors text-sm"
              >
                Book Tickets
              </button>
            )}

            {movie.status === 'coming_soon' && (
              <div className="mt-6 inline-flex items-center gap-2 bg-white/[0.06] px-5 py-3 rounded-xl">
                <Play size={14} className="text-white/40" />
                <span className="text-sm text-white/40">Coming Soon</span>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="mt-10">
          <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-3">Synopsis</h3>
          <p className="text-sm text-white/50 leading-relaxed max-w-3xl">{movie.description}</p>
        </div>

        {/* Cast */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Cast</h3>
          <div className="flex flex-wrap gap-2">
            {movie.cast.map((actor) => (
              <span
                key={actor}
                className="text-sm bg-white/[0.04] text-white/50 px-4 py-2 rounded-xl border border-white/[0.06]"
              >
                {actor}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
