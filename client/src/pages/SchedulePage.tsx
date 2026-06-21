import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { selectShow, selectDate, clearSeats } from '../store/bookingSlice';
import api from '../services/api';
import { ArrowLeft, MapPin, ChevronRight, Calendar, Film } from 'lucide-react';

interface Show {
  _id: string;
  movieId: { _id: string; title: string; poster: string; banner: string; description: string; genre: string[]; duration: number; rating: number; formats: string[]; cast: string[]; status: string; releaseDate: string };
  theatreId: { _id: string; name: string; location: { address: string; city: string; state: string }; basePrice: number; screens: { name: string }[] };
  screenIndex: number;
  date: string;
  time: string;
  format: string;
  price: number;
  seatStatus: Record<string, string>;
}

function generateDates(count: number) {
  const dates = [];
  const today = new Date();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push({
      date: d.toISOString().split('T')[0],
      day: dayNames[d.getDay()],
      dayNum: d.getDate(),
      month: monthNames[d.getMonth()],
      isToday: i === 0,
    });
  }
  return dates;
}

export default function SchedulePage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const movie = useSelector((state: RootState) => state.booking.selectedMovie);
  const storedDate = useSelector((state: RootState) => state.booking.selectedDate);
  const [shows, setShows] = useState<Show[]>([]);
  const [selectedDate, setSelectedDate] = useState(storedDate || generateDates(7)[0].date);
  const [selectedFormat, setSelectedFormat] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const dateScrollRef = useRef<HTMLDivElement>(null);

  const dates = generateDates(14);

  useEffect(() => {
    if (!movieId) return;
    setLoading(true);
    api.get(`/shows/movie/${movieId}?date=${selectedDate}`)
      .then((res) => {
        setShows(res.data);
        if (res.data.length > 0 && !selectedFormat) {
          const formats = [...new Set(res.data.map((s: Show) => s.format))];
          setSelectedFormat(formats[0] as string);
        }
      })
      .catch(() => setShows([]))
      .finally(() => setLoading(false));
  }, [movieId, selectedDate]);

  useEffect(() => {
    dispatch(selectDate(selectedDate));
  }, [selectedDate, dispatch]);

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    dispatch(clearSeats());
  };

  const handleTimeSelect = (show: Show) => {
    dispatch(selectShow(show));
    navigate(`/seats/${show._id}`);
  };

  const filteredShows = selectedFormat
    ? shows.filter((s) => s.format === selectedFormat)
    : shows;

  const groupedShows = filteredShows.reduce((acc, show) => {
    const theatreId = show.theatreId._id;
    if (!acc[theatreId]) {
      acc[theatreId] = { theatre: show.theatreId, shows: [] };
    }
    acc[theatreId].shows.push(show);
    return acc;
  }, {} as Record<string, { theatre: Show['theatreId']; shows: Show[] }>);

  const availableFormats = [...new Set(shows.map((s) => s.format))];

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 h-16 sm:h-20">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl flex items-center justify-center transition-colors"
            >
              <ArrowLeft size={18} className="text-white" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-white truncate">
                {movie?.title || 'Movie'}
              </h1>
              <p className="text-[10px] sm:text-xs text-white/30">Select date & time</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Date Selector */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={14} className="text-white/30" />
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Select Date</h3>
          </div>
          <div
            ref={dateScrollRef}
            className="flex gap-2 overflow-x-auto no-scrollbar pb-2"
          >
            {dates.map((d) => (
              <button
                key={d.date}
                onClick={() => handleDateSelect(d.date)}
                className={`flex-shrink-0 w-[64px] sm:w-[72px] py-3 rounded-xl flex flex-col items-center gap-0.5 transition-all duration-200 border ${
                  selectedDate === d.date
                    ? 'bg-white text-black border-white'
                    : 'bg-white/[0.02] text-white/30 border-white/[0.06] hover:border-white/20 hover:text-white/60'
                }`}
              >
                <span className="text-[9px] font-medium uppercase">
                  {d.isToday ? 'Today' : d.day}
                </span>
                <span className="text-lg font-bold">{d.dayNum}</span>
                <span className="text-[9px]">{d.month}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Format Filter */}
        {availableFormats.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Film size={14} className="text-white/30" />
              <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Format</h3>
            </div>
            <div className="flex gap-2">
              {availableFormats.map((format) => (
                <button
                  key={format}
                  onClick={() => setSelectedFormat(format as string)}
                  className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                    selectedFormat === format
                      ? 'bg-white text-black border-white'
                      : 'bg-white/[0.02] text-white/30 border-white/[0.06] hover:border-white/20'
                  }`}
                >
                  {format}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Shows by Theatre */}
        <div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            </div>
          ) : Object.keys(groupedShows).length === 0 ? (
            <div className="text-center py-20 bg-white/[0.02] rounded-2xl border border-white/[0.04]">
              <p className="text-white/20 text-sm">No shows available for this date</p>
              <p className="text-white/10 text-xs mt-1">Try a different date</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.values(groupedShows).map(({ theatre, shows: theatreShows }, index) => (
                <div
                  key={theatre._id}
                  className="bg-surface-2 rounded-2xl p-5 border border-white/[0.04] animate-fade-in"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-white">{theatre.name}</h3>
                      <div className="flex items-center gap-1.5 mt-1">
                        <MapPin size={10} className="text-white/20 flex-shrink-0" />
                        <p className="text-[10px] text-white/25 truncate">{theatre.location.address}</p>
                      </div>
                    </div>
                    <span className="text-xs text-white/20 ml-3 flex-shrink-0">
                      ₹{theatreShows[0]?.price}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {theatreShows.map((show) => (
                      <button
                        key={show._id}
                        onClick={() => handleTimeSelect(show)}
                        className="flex items-center gap-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-white/20 rounded-xl px-4 py-2.5 transition-all duration-200 group"
                      >
                        <span className="text-sm font-medium text-white">{show.time}</span>
                        <span className="text-[10px] text-white/20 bg-white/[0.04] px-1.5 py-0.5 rounded">{show.format}</span>
                        <ChevronRight size={12} className="text-white/15 group-hover:text-white/40 transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
