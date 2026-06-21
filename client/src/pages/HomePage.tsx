import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { selectMovie } from '../store/bookingSlice';
import { toggleFavorite } from '../store/favoritesSlice';
import api from '../services/api';
import { Search, MapPin, Star, Heart, SlidersHorizontal, X, Clock, ChevronRight } from 'lucide-react';
import { MovieGridSkeleton, TheatreCardSkeleton } from '../components/Skeleton';

interface Movie {
  _id: string;
  title: string;
  poster: string;
  banner: string;
  description: string;
  genre: string[];
  rating: number;
  duration: number;
  status: string;
  formats: string[];
  cast: string[];
  releaseDate: string;
}

interface Theatre {
  _id: string;
  name: string;
  location: { address: string; city: string; state: string };
  basePrice: number;
  screens: { name: string }[];
}

const GENRES = ['All', 'Action', 'Drama', 'Sci-Fi', 'Comedy', 'Animation', 'Thriller', 'Adventure', 'Biography', 'Family'];

export default function HomePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [activeTab, setActiveTab] = useState<'now_showing' | 'coming_soon'>('now_showing');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesRes, theatresRes] = await Promise.all([
          api.get('/movies'),
          api.get('/theatres'),
        ]);
        setMovies(moviesRes.data);
        setTheatres(theatresRes.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const nowShowing = movies.filter((m) => m.status === 'now_showing');
  const comingSoon = movies.filter((m) => m.status === 'coming_soon');
  const displayMovies = activeTab === 'now_showing' ? nowShowing : comingSoon;

  const filteredMovies = useMemo(() => {
    return displayMovies.filter((m) => {
      const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGenre = selectedGenre === 'All' || m.genre.includes(selectedGenre);
      return matchesSearch && matchesGenre;
    });
  }, [displayMovies, searchQuery, selectedGenre]);

  const handleMovieClick = (movie: Movie) => {
    dispatch(selectMovie(movie));
    navigate(`/movie/${movie._id}`);
  };

  const handleFavoriteClick = (e: React.MouseEvent, movie: Movie) => {
    e.stopPropagation();
    dispatch(toggleFavorite({
      _id: movie._id,
      title: movie.title,
      poster: movie.poster,
      rating: movie.rating,
      genre: movie.genre,
    }));
  };

  const isFavorited = (id: string) => favorites.some((m) => m._id === id);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center">
                <span className="text-black font-bold text-sm">CB</span>
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">CineBook</h1>
                <p className="text-[9px] text-white/30 tracking-widest uppercase">Movie Tickets</p>
              </div>
            </div>

            {/* Desktop Search */}
            <div className="hidden lg:block flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input
                  type="text"
                  placeholder="Search movies, genres, theatres..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2.5 rounded-xl transition-all ${showFilters ? 'bg-white text-black' : 'bg-white/[0.04] text-white/40 hover:text-white'}`}
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Mobile Search */}
        <div className="lg:hidden mb-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
            <input
              type="text"
              placeholder="Search movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-3 pl-10 pr-10 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Genre Filters */}
        {showFilters && (
          <div className="mb-6 animate-fade-in">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
              {GENRES.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all ${
                    selectedGenre === genre
                      ? 'bg-white text-black'
                      : 'bg-white/[0.04] text-white/40 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-8">
          <div className="flex gap-1 bg-white/[0.03] rounded-2xl p-1 w-fit">
            <button
              onClick={() => setActiveTab('now_showing')}
              className={`px-5 sm:px-8 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'now_showing'
                  ? 'bg-white text-black'
                  : 'text-white/30 hover:text-white/60'
              }`}
            >
              Now Showing
            </button>
            <button
              onClick={() => setActiveTab('coming_soon')}
              className={`px-5 sm:px-8 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'coming_soon'
                  ? 'bg-white text-black'
                  : 'text-white/30 hover:text-white/60'
              }`}
            >
              Coming Soon
            </button>
          </div>
        </div>

        {/* Movies Grid */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg sm:text-xl font-bold">
              {activeTab === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
            </h2>
            <span className="text-xs text-white/20">{filteredMovies.length} movies</span>
          </div>

          {loading ? (
            <MovieGridSkeleton />
          ) : filteredMovies.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-white/20 text-sm">No movies found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {filteredMovies.map((movie, index) => (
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

                    {/* Rating Badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg">
                      <Star size={10} className="text-white fill-white" />
                      <span className="text-[10px] font-semibold">{movie.rating}</span>
                    </div>

                    {/* Favorite Button */}
                    <button
                      onClick={(e) => handleFavoriteClick(e, movie)}
                      className="absolute top-3 left-3 w-8 h-8 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-black/80"
                    >
                      <Heart
                        size={14}
                        className={isFavorited(movie._id) ? 'text-white fill-white' : 'text-white/60'}
                      />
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
                  <div className="flex items-center gap-2 mt-1.5">
                    <Clock size={10} className="text-white/20" />
                    <span className="text-[10px] text-white/20">{movie.duration} min</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Theatres */}
        <section className="mb-24 lg:mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg sm:text-xl font-bold">Available Theatres</h2>
            <span className="text-xs text-white/20">{theatres.length} theatres</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <TheatreCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {theatres.map((theatre, index) => (
                <div
                  key={theatre._id}
                  className="group bg-surface-2 hover:bg-surface-3 rounded-2xl p-5 border border-white/[0.04] hover:border-white/[0.08] transition-all duration-300 cursor-pointer animate-fade-in"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-white group-hover:text-white/90 transition-colors">
                        {theatre.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <MapPin size={11} className="text-white/20 flex-shrink-0" />
                        <p className="text-xs text-white/25 truncate">{theatre.location.address}</p>
                      </div>
                    </div>
                    <div className="text-right ml-4 flex-shrink-0">
                      <span className="text-white font-bold text-base">₹{theatre.basePrice}</span>
                      <p className="text-[9px] text-white/20 mt-0.5">onwards</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex gap-1.5">
                      {theatre.screens.slice(0, 3).map((screen, i) => (
                        <span
                          key={i}
                          className="text-[10px] bg-white/[0.04] text-white/30 px-2.5 py-1 rounded-lg"
                        >
                          {screen.name}
                        </span>
                      ))}
                    </div>
                    <ChevronRight size={14} className="text-white/15 group-hover:text-white/40 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
