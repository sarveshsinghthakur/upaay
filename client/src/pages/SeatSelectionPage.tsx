import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { toggleSeat, removeSeat, MAX_SEATS } from '../store/bookingSlice';
import api from '../services/api';
import { ArrowLeft, Info, Minus, Plus, Check } from 'lucide-react';

interface Show {
  _id: string;
  movieId: { _id: string; title: string; poster: string };
  theatreId: { _id: string; name: string };
  screenIndex: number;
  date: string;
  time: string;
  format: string;
  price: number;
  seatStatus: Record<string, string>;
}

const ROWS = 'ABCDEFGHIJKLM'.split('');
const COLS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function SeatSelectionPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedSeats = useSelector((state: RootState) => state.booking.selectedSeats);
  const [show, setShow] = useState<Show | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);

  useEffect(() => {
    if (!showId) return;
    api.get(`/shows/${showId}`)
      .then((res) => setShow(res.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [showId, navigate]);

  const handleSeatClick = (seatId: string) => {
    if (!show || !show.seatStatus) return;
    const status = show.seatStatus[seatId];
    if (status === 'occupied' || status === 'locked') return;

    const isSelected = selectedSeats.includes(seatId);
    if (isSelected) {
      dispatch(removeSeat({ seatId, price: show.price }));
    } else {
      dispatch(toggleSeat({ seatId, price: show.price }));
    }
  };

  const getSeatStatus = (seatId: string): 'available' | 'occupied' | 'selected' => {
    if (selectedSeats.includes(seatId)) return 'selected';
    if (!show || !show.seatStatus) return 'available';
    const status = show.seatStatus[seatId];
    if (status === 'occupied' || status === 'locked') return 'occupied';
    return 'available';
  };

  const getSeatStyle = (status: 'available' | 'occupied' | 'selected') => {
    switch (status) {
      case 'selected':
        return 'bg-white text-black border-white shadow-lg shadow-white/20 scale-110';
      case 'occupied':
        return 'bg-white/[0.06] border-white/[0.04] text-white/10 cursor-not-allowed';
      default:
        return 'bg-transparent border-white/[0.12] text-white/20 hover:border-white/40 hover:text-white/50 cursor-pointer';
    }
  };

  const seatTotal = selectedSeats.length * (show?.price || 0);
  const BOOKING_FEE = 30;
  const CONVENIENCE_FEE = 25;
  const total = seatTotal + BOOKING_FEE + CONVENIENCE_FEE;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-48 lg:pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
              >
                <ArrowLeft size={18} className="text-white" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-white truncate">
                  {show?.movieId?.title}
                </h1>
                <p className="text-[10px] sm:text-xs text-white/30 truncate">
                  {show?.theatreId?.name} · {show?.format} · {show?.date} {show?.time}
                </p>
              </div>
            </div>
            <div className="text-right flex-shrink-0 ml-4">
              <p className="text-lg sm:text-xl font-bold text-white">₹{total}</p>
              <p className="text-[10px] text-white/20">{selectedSeats.length} seat(s)</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Screen Indicator */}
        <div className="mb-10 sm:mb-12">
          <div className="relative mx-auto max-w-[320px] sm:max-w-[400px]">
            <div className="h-[2px] bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-full" />
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-[70%] h-[24px] bg-white/[0.03] rounded-full blur-xl" />
            <p className="text-center text-[10px] text-white/15 mt-3 tracking-[0.3em] uppercase font-medium">
              Screen
            </p>
          </div>
        </div>

        {/* Seat Grid */}
        <div className="mb-8 overflow-x-auto no-scrollbar">
          <div className="min-w-[340px] sm:min-w-0 mx-auto max-w-[500px]">
            {ROWS.map((row) => (
              <div key={row} className="flex items-center gap-1 sm:gap-1.5 mb-1 sm:mb-1.5">
                <span className="w-5 text-center text-[10px] text-white/15 font-medium">{row}</span>
                <div className="flex gap-1 sm:gap-1.5 justify-center flex-1">
                  {COLS.map((col) => {
                    const seatId = `${row}${col}`;
                    const status = getSeatStatus(seatId);
                    return (
                      <button
                        key={seatId}
                        onClick={() => handleSeatClick(seatId)}
                        onMouseEnter={() => setHoveredSeat(seatId)}
                        onMouseLeave={() => setHoveredSeat(null)}
                        disabled={status === 'occupied'}
                        className={`w-[24px] h-[24px] sm:w-[28px] sm:h-[28px] lg:w-[32px] lg:h-[32px] rounded-lg border text-[9px] sm:text-[10px] font-medium flex items-center justify-center transition-all duration-200 ${getSeatStyle(status)}`}
                        title={seatId}
                      >
                        {status === 'selected' ? (
                          <Check size={12} strokeWidth={3} />
                        ) : (
                          col
                        )}
                      </button>
                    );
                  })}
                </div>
                <span className="w-5 text-center text-[10px] text-white/15 font-medium">{row}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Column Numbers */}
        <div className="max-w-[500px] mx-auto px-8 mb-8">
          <div className="flex justify-between">
            {COLS.map((col) => (
              <span key={col} className="text-[9px] text-white/10">{col}</span>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 sm:gap-8 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md border border-white/[0.15]" />
            <span className="text-[10px] text-white/30">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-white" />
            <span className="text-[10px] text-white/30">Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-white/[0.06]" />
            <span className="text-[10px] text-white/30">Occupied</span>
          </div>
        </div>

        {/* Max Seats Info */}
        <div className="flex items-center justify-center gap-2 text-white/15 mb-6">
          <Info size={12} />
          <span className="text-[10px]">
            Max {MAX_SEATS} seats per booking · Selected: {selectedSeats.length}/{MAX_SEATS}
          </span>
        </div>

        {/* Selected Seats Tags */}
        {selectedSeats.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-6 animate-fade-in">
            {[...selectedSeats].sort().map((seat) => (
              <span
                key={seat}
                className="text-xs bg-white text-black px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5"
              >
                <Check size={10} strokeWidth={3} />
                {seat}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Price Bar */}
      <div className="fixed bottom-16 lg:bottom-0 left-0 right-0 bg-black/90 backdrop-blur-2xl border-t border-white/[0.06] z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/30">Total</p>
              <p className="text-xl sm:text-2xl font-bold text-white">₹{total}</p>
            </div>
            <button
              onClick={() => navigate('/booking-summary')}
              disabled={selectedSeats.length === 0}
              className={`px-6 sm:px-8 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                selectedSeats.length > 0
                  ? 'bg-white text-black hover:bg-white/90'
                  : 'bg-white/[0.06] text-white/20 cursor-not-allowed'
              }`}
            >
              Proceed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
