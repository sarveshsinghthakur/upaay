import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import api from '../services/api';
import { CheckCircle, Calendar, Clock, MapPin, Download, Share2, Home } from 'lucide-react';

interface Booking {
  _id: string;
  showId: {
    movieId: { title: string; poster: string };
    theatreId: { name: string; location: { address: string } };
    date: string;
    time: string;
    format: string;
    screenIndex: number;
  };
  seats: string[];
  totalAmount: number;
  bookingFee: number;
  convenienceFee: number;
  paymentId: string;
  bookedAt: string;
  status: string;
}

export default function BookingConfirmedPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) return;
    api.get('/bookings')
      .then((res) => {
        const found = res.data.find((b: Booking) => b._id === bookingId);
        setBooking(found || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <p className="text-white/30 text-sm mb-4">Booking not found</p>
        <button onClick={() => navigate('/')} className="text-white text-sm font-semibold bg-white px-6 py-2.5 rounded-xl">
          Go Home
        </button>
      </div>
    );
  }

  const qrData = JSON.stringify({
    bookingId: booking._id,
    seats: booking.seats,
    show: booking.showId.date + ' ' + booking.showId.time,
    theatre: booking.showId.theatreId.name,
  });

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Success Header */}
      <div className="px-4 sm:px-6 pt-16 sm:pt-20 pb-8 text-center">
        <div className="animate-scale-in">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-black" strokeWidth={2} />
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 animate-fade-in">Booking Confirmed!</h1>
        <p className="text-sm text-white/30 animate-fade-in" style={{ animationDelay: '100ms' }}>
          Your tickets have been booked successfully
        </p>
      </div>

      {/* Ticket Card */}
      <div className="max-w-md mx-auto px-4 sm:px-6">
        <div className="bg-surface-2 rounded-3xl overflow-hidden border border-white/[0.06] animate-slide-up">
          {/* Movie Info */}
          <div className="p-5 sm:p-6 border-b border-dashed border-white/[0.08]">
            <div className="flex gap-4">
              <img
                src={booking.showId.movieId?.poster}
                alt="Movie"
                className="w-[70px] h-[100px] rounded-xl object-cover flex-shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/70x100/111/333?text=Movie';
                }}
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-white line-clamp-1">
                  {booking.showId.movieId?.title}
                </h2>
                <p className="text-xs text-white/30 font-medium mt-1">{booking.showId.format}</p>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Calendar size={11} className="text-white/20" />
                    <span className="text-xs text-white/40">{booking.showId.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={11} className="text-white/20" />
                    <span className="text-xs text-white/40">{booking.showId.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={11} className="text-white/20" />
                    <span className="text-xs text-white/40">{booking.showId.theatreId?.name}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Seats */}
          <div className="p-5 sm:p-6 border-b border-dashed border-white/[0.08]">
            <p className="text-[10px] text-white/20 uppercase tracking-wider mb-3 font-medium">Seats</p>
            <div className="flex flex-wrap gap-2">
              {[...booking.seats].sort().map((seat) => (
                <span
                  key={seat}
                  className="text-sm bg-white text-black px-4 py-2 rounded-xl font-bold"
                >
                  {seat}
                </span>
              ))}
            </div>
          </div>

          {/* QR Code */}
          <div className="p-5 sm:p-6 flex flex-col items-center">
            <div className="bg-white p-3 rounded-2xl mb-3">
              <QRCodeSVG value={qrData} size={130} fgColor="#000" bgColor="#fff" />
            </div>
            <p className="text-[9px] text-white/15 font-mono">{booking._id}</p>
          </div>

          {/* Price */}
          <div className="px-5 sm:px-6 pb-5 sm:pb-6">
            <div className="bg-white/[0.03] rounded-xl p-4 border border-white/[0.04]">
              <div className="flex justify-between items-center">
                <span className="text-xs text-white/30">Total Paid</span>
                <span className="text-lg font-bold text-white">₹{booking.totalAmount}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-white/15">Payment ID</span>
                <span className="text-[10px] text-white/15 font-mono">{booking.paymentId}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Booked On */}
        <p className="text-[10px] text-white/15 text-center mt-4">
          Booked on {new Date(booking.bookedAt).toLocaleString('en-IN')}
        </p>

        {/* Actions */}
        <div className="mt-6 space-y-3 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <button
            onClick={() => navigate('/my-bookings')}
            className="w-full bg-white text-black font-bold py-4 rounded-xl text-sm hover:bg-white/90 transition-colors"
          >
            View My Bookings
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-white/[0.04] text-white/40 font-medium py-4 rounded-xl text-sm hover:bg-white/[0.08] transition-colors border border-white/[0.06]"
          >
            Browse More Movies
          </button>
        </div>
      </div>
    </div>
  );
}
