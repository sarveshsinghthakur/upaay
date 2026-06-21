import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { QRCodeSVG } from 'qrcode.react';
import api from '../services/api';
import { Ticket, Calendar, Clock, MapPin, X, Eye, EyeOff, Trash2 } from 'lucide-react';

interface Booking {
  _id: string;
  showId: {
    movieId: { title: string; poster: string; genre: string[] };
    theatreId: { name: string; location: { address: string } };
    date: string;
    time: string;
    format: string;
  };
  seats: string[];
  totalAmount: number;
  status: string;
  bookedAt: string;
}

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, [isAuthenticated, navigate]);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings');
      setBookings(res.data);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
    } catch (error) {
      console.error('Failed to cancel booking:', error);
    } finally {
      setCancellingId(null);
    }
  };

  if (!isAuthenticated) return null;

  const activeBookings = bookings.filter((b) => b.status === 'confirmed');
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white">My Bookings</h1>
              <p className="text-[10px] sm:text-xs text-white/30">
                {activeBookings.length} active · {cancelledBookings.length} cancelled
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-16 h-16 bg-white/[0.03] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Ticket size={28} className="text-white/10" />
            </div>
            <p className="text-white/25 text-sm mb-4">No bookings yet</p>
            <button
              onClick={() => navigate('/')}
              className="text-white text-sm font-semibold bg-white px-6 py-2.5 rounded-xl"
            >
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Active Bookings */}
            {activeBookings.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold text-white/25 uppercase tracking-wider mb-4">Active</h2>
                <div className="space-y-3">
                  {activeBookings.map((booking, index) => (
                    <BookingCard
                      key={booking._id}
                      booking={booking}
                      onCancel={handleCancel}
                      cancellingId={cancellingId}
                      index={index}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Cancelled Bookings */}
            {cancelledBookings.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold text-white/25 uppercase tracking-wider mb-4">Cancelled</h2>
                <div className="space-y-3">
                  {cancelledBookings.map((booking, index) => (
                    <BookingCard
                      key={booking._id}
                      booking={booking}
                      onCancel={handleCancel}
                      cancellingId={cancellingId}
                      index={index}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingCard({
  booking,
  onCancel,
  cancellingId,
  index,
}: {
  booking: Booking;
  onCancel: (id: string) => void;
  cancellingId: string | null;
  index: number;
}) {
  const [showQR, setShowQR] = useState(false);
  const isCancelled = booking.status === 'cancelled';

  const qrData = JSON.stringify({
    bookingId: booking._id,
    seats: booking.seats,
    show: booking.showId.date + ' ' + booking.showId.time,
    theatre: booking.showId.theatreId?.name,
  });

  return (
    <div
      className={`bg-surface-2 rounded-2xl overflow-hidden border transition-all duration-300 animate-fade-in ${
        isCancelled ? 'border-white/[0.03] opacity-50' : 'border-white/[0.06] hover:border-white/[0.1]'
      }`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="p-4 sm:p-5">
        <div className="flex gap-3 sm:gap-4">
          <img
            src={booking.showId.movieId?.poster}
            alt="Movie"
            className="w-[60px] h-[85px] sm:w-[70px] sm:h-[100px] rounded-xl object-cover flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/70x100/111/333?text=Movie';
            }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                  {booking.showId.movieId?.title}
                </h3>
                <span className="text-[10px] sm:text-xs text-white/30 font-medium">
                  {booking.showId.format}
                </span>
              </div>
              {isCancelled && (
                <span className="text-[9px] bg-white/[0.06] text-white/30 px-2 py-1 rounded-lg font-medium ml-2 flex-shrink-0">
                  Cancelled
                </span>
              )}
            </div>

            <div className="mt-2 sm:mt-3 space-y-1">
              <div className="flex items-center gap-1.5">
                <Calendar size={10} className="text-white/20" />
                <span className="text-[10px] sm:text-xs text-white/30">{booking.showId.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock size={10} className="text-white/20" />
                <span className="text-[10px] sm:text-xs text-white/30">{booking.showId.time}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin size={10} className="text-white/20" />
                <span className="text-[10px] sm:text-xs text-white/30 truncate">
                  {booking.showId.theatreId?.name}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3">
              <div className="flex flex-wrap gap-1">
                {booking.seats.map((seat) => (
                  <span
                    key={seat}
                    className="text-[10px] bg-white/[0.06] text-white/40 px-2 py-0.5 rounded-md font-medium"
                  >
                    {seat}
                  </span>
                ))}
              </div>
              <span className="text-sm font-bold text-white ml-3">₹{booking.totalAmount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      {!isCancelled && (
        <div className="border-t border-white/[0.04] px-4 sm:px-5 py-3 flex items-center justify-between">
          <button
            onClick={() => setShowQR(!showQR)}
            className="flex items-center gap-1.5 text-[10px] sm:text-xs text-white/30 font-medium hover:text-white/60 transition-colors"
          >
            {showQR ? <EyeOff size={12} /> : <Eye size={12} />}
            {showQR ? 'Hide QR' : 'Show QR Code'}
          </button>
          <button
            onClick={() => onCancel(booking._id)}
            disabled={cancellingId === booking._id}
            className="flex items-center gap-1.5 text-[10px] sm:text-xs text-white/30 font-medium hover:text-white/60 transition-colors disabled:opacity-50"
          >
            {cancellingId === booking._id ? (
              <span>Cancelling...</span>
            ) : (
              <>
                <Trash2 size={12} />
                Cancel
              </>
            )}
          </button>
        </div>
      )}

      {/* QR Code */}
      {showQR && (
        <div className="border-t border-white/[0.04] px-4 sm:px-5 py-5 flex flex-col items-center animate-fade-in">
          <div className="bg-white p-3 rounded-2xl">
            <QRCodeSVG value={qrData} size={110} fgColor="#000" bgColor="#fff" />
          </div>
          <p className="text-[9px] text-white/10 mt-2 font-mono">{booking._id}</p>
        </div>
      )}
    </div>
  );
}
