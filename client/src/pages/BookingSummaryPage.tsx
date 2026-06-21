import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { ArrowLeft, Clock, Calendar, MapPin, Ticket, Shield, Check } from 'lucide-react';

export default function BookingSummaryPage() {
  const navigate = useNavigate();
  const {
    selectedMovie,
    selectedTheatre,
    selectedShow,
    selectedDate,
    selectedTime,
    selectedFormat,
    selectedSeats,
    totalPrice,
  } = useSelector((state: RootState) => state.booking);

  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  const BOOKING_FEE = 30;
  const CONVENIENCE_FEE = 25;
  const seatTotal = selectedSeats.length * (selectedShow?.price || 0);

  const handleProceed = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate('/payment');
  };

  if (!selectedShow || selectedSeats.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <div className="w-16 h-16 bg-white/[0.04] rounded-2xl flex items-center justify-center mb-4">
          <Ticket size={28} className="text-white/15" />
        </div>
        <p className="text-white/30 text-sm mb-4">No seats selected</p>
        <button
          onClick={() => navigate('/')}
          className="text-white text-sm font-semibold bg-white px-6 py-2.5 rounded-xl"
        >
          Browse Movies
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 lg:pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 h-16 sm:h-20">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl flex items-center justify-center transition-colors"
            >
              <ArrowLeft size={18} className="text-white" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white">Booking Summary</h1>
              <p className="text-[10px] sm:text-xs text-white/30">Review your booking</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Movie Info Card */}
        <div className="bg-surface-2 rounded-2xl p-5 border border-white/[0.04] mb-4 animate-fade-in">
          <div className="flex gap-4">
            <img
              src={selectedMovie?.poster || selectedShow.movieId?.poster}
              alt="Movie"
              className="w-[80px] sm:w-[100px] h-[120px] sm:h-[150px] rounded-xl object-cover flex-shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/100x150/111/333?text=Movie';
              }}
            />
            <div className="flex-1 min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white line-clamp-1">
                {selectedMovie?.title || selectedShow.movieId?.title}
              </h2>
              <p className="text-xs text-white/30 mt-1">{selectedFormat || selectedShow.format}</p>

              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar size={12} className="text-white/20" />
                  <span className="text-xs text-white/40">{selectedDate || selectedShow.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={12} className="text-white/20" />
                  <span className="text-xs text-white/40">{selectedTime || selectedShow.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={12} className="text-white/20" />
                  <span className="text-xs text-white/40 truncate">
                    {selectedTheatre?.name || selectedShow.theatreId?.name}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Seats */}
        <div className="bg-surface-2 rounded-2xl p-5 border border-white/[0.04] mb-4 animate-fade-in" style={{ animationDelay: '60ms' }}>
          <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Selected Seats</h3>
          <div className="flex flex-wrap gap-2">
            {[...selectedSeats].sort().map((seat) => (
              <span
                key={seat}
                className="text-sm bg-white text-black px-4 py-2 rounded-xl font-bold flex items-center gap-1.5"
              >
                <Check size={12} strokeWidth={3} />
                {seat}
              </span>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="bg-surface-2 rounded-2xl p-5 border border-white/[0.04] mb-4 animate-fade-in" style={{ animationDelay: '120ms' }}>
          <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">Price Details</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-white/40">
                Tickets ({selectedSeats.length} × ₹{selectedShow.price})
              </span>
              <span className="text-sm text-white font-medium">₹{seatTotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-white/40">Booking Fee</span>
              <span className="text-sm text-white font-medium">₹{BOOKING_FEE}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-white/40">Convenience Fee</span>
              <span className="text-sm text-white font-medium">₹{CONVENIENCE_FEE}</span>
            </div>
            <div className="border-t border-white/[0.06] pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-white">Total</span>
                <span className="text-xl font-bold text-white">₹{totalPrice}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Note */}
        <div className="flex items-center gap-3 bg-white/[0.02] rounded-xl px-4 py-3 border border-white/[0.04] animate-fade-in" style={{ animationDelay: '180ms' }}>
          <Shield size={16} className="text-white/20 flex-shrink-0" />
          <p className="text-[10px] text-white/20">
            Cancellation is available up to 2 hours before show time. Your booking data is encrypted and secure.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-16 lg:bottom-0 left-0 right-0 bg-black/90 backdrop-blur-2xl border-t border-white/[0.06] z-30">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/30">Total Amount</p>
              <p className="text-xl sm:text-2xl font-bold text-white">₹{totalPrice}</p>
            </div>
            <button
              onClick={handleProceed}
              className="px-6 sm:px-8 py-3.5 rounded-xl font-semibold text-sm bg-white text-black hover:bg-white/90 transition-colors"
            >
              {isAuthenticated ? 'Proceed to Pay' : 'Login to Pay'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
