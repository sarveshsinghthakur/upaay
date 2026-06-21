import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { clearSelection } from '../store/bookingSlice';
import api from '../services/api';
import { ArrowLeft, CreditCard, Lock, CheckCircle, XCircle, Loader2, Smartphone } from 'lucide-react';

interface PaymentForm {
  cardNumber: string;
  cardHolder: string;
  expiry: string;
  cvv: string;
  upiId: string;
}

export default function PaymentPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedShow, selectedSeats, totalPrice } = useSelector(
    (state: RootState) => state.booking
  );

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi'>('card');
  const [form, setForm] = useState<PaymentForm>({
    cardNumber: '',
    cardHolder: '',
    expiry: '',
    cvv: '',
    upiId: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof PaymentForm, string>>>({});
  const [processing, setProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'success' | 'failed'>('idle');

  if (!selectedShow || selectedSeats.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <p className="text-white/30 text-sm mb-4">No booking data found</p>
        <button onClick={() => navigate('/')} className="text-white text-sm font-semibold bg-white px-6 py-2.5 rounded-xl">
          Browse Movies
        </button>
      </div>
    );
  }

  const validateCard = (): boolean => {
    const newErrors: Partial<Record<keyof PaymentForm, string>> = {};
    const rawCard = form.cardNumber.replace(/\s/g, '');

    if (!rawCard || rawCard.length < 16) {
      newErrors.cardNumber = 'Enter a valid 16-digit card number';
    } else if (!/^\d+$/.test(rawCard)) {
      newErrors.cardNumber = 'Card number must contain only digits';
    }
    if (!form.cardHolder || form.cardHolder.trim().length < 2) {
      newErrors.cardHolder = 'Enter cardholder name';
    }
    if (!form.expiry || !/^\d{2}\/\d{2}$/.test(form.expiry)) {
      newErrors.expiry = 'Enter expiry as MM/YY';
    } else {
      const [month] = form.expiry.split('/').map(Number);
      if (month < 1 || month > 12) newErrors.expiry = 'Invalid month';
    }
    if (!form.cvv || !/^\d{3,4}$/.test(form.cvv)) {
      newErrors.cvv = 'Enter valid CVV (3-4 digits)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateUPI = (): boolean => {
    const newErrors: Partial<Record<keyof PaymentForm, string>> = {};
    if (!form.upiId || !/^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(form.upiId)) {
      newErrors.upiId = 'Enter a valid UPI ID (e.g., name@upi)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async () => {
    const isValid = paymentMethod === 'card' ? validateCard() : validateUPI();
    if (!isValid) return;

    setProcessing(true);
    try {
      const res = await api.post('/bookings', {
        showId: selectedShow?._id,
        seats: selectedSeats,
        paymentDetails: {
          method: paymentMethod,
          ...(paymentMethod === 'card'
            ? { cardLast4: form.cardNumber.replace(/\s/g, '').slice(-4) }
            : { upiId: form.upiId }),
        },
      });

      setPaymentStatus('success');
      dispatch(clearSelection());

      setTimeout(() => {
        navigate(`/booking-confirmed/${res.data.booking._id}`);
      }, 1500);
    } catch (error: any) {
      setPaymentStatus('failed');
      setTimeout(() => setPaymentStatus('idle'), 2500);
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\D/g, '').slice(0, 16);
    return v.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 2) return v.slice(0, 2) + '/' + v.slice(2);
    return v;
  };

  if (paymentStatus === 'success') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <div className="animate-scale-in">
          <CheckCircle size={72} className="text-white mx-auto mb-6" strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2 animate-fade-in">Payment Successful!</h2>
        <p className="text-sm text-white/30 text-center animate-fade-in" style={{ animationDelay: '100ms' }}>
          Redirecting to your booking confirmation...
        </p>
      </div>
    );
  }

  if (paymentStatus === 'failed') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <div className="animate-scale-in">
          <XCircle size={72} className="text-white mx-auto mb-6" strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2 animate-fade-in">Payment Failed</h2>
        <p className="text-sm text-white/30 text-center animate-fade-in" style={{ animationDelay: '100ms' }}>
          Please try again or use a different payment method
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 lg:pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-2xl border-b border-white/[0.04]">
        <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 h-16 sm:h-20">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl flex items-center justify-center transition-colors"
            >
              <ArrowLeft size={18} className="text-white" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white">Payment</h1>
              <p className="text-[10px] sm:text-xs text-white/30">Complete your booking</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Amount */}
        <div className="bg-white text-black rounded-2xl p-6 text-center mb-8 animate-fade-in">
          <p className="text-xs text-black/40 mb-1 font-medium">Amount to Pay</p>
          <p className="text-4xl font-bold tracking-tight">₹{totalPrice}</p>
        </div>

        {/* Payment Method Toggle */}
        <div className="flex gap-2 mb-8 animate-fade-in" style={{ animationDelay: '60ms' }}>
          <button
            onClick={() => setPaymentMethod('card')}
            className={`flex-1 flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
              paymentMethod === 'card'
                ? 'bg-white text-black border-white'
                : 'bg-white/[0.02] text-white/30 border-white/[0.06] hover:border-white/20'
            }`}
          >
            <CreditCard size={18} />
            Card
          </button>
          <button
            onClick={() => setPaymentMethod('upi')}
            className={`flex-1 flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
              paymentMethod === 'upi'
                ? 'bg-white text-black border-white'
                : 'bg-white/[0.02] text-white/30 border-white/[0.06] hover:border-white/20'
            }`}
          >
            <Smartphone size={18} />
            UPI
          </button>
        </div>

        {/* Card Form */}
        {paymentMethod === 'card' && (
          <div className="space-y-4 animate-fade-in" style={{ animationDelay: '120ms' }}>
            <div>
              <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">Card Number</label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                value={form.cardNumber}
                onChange={(e) => setForm({ ...form, cardNumber: formatCardNumber(e.target.value) })}
                className={`w-full bg-white/[0.03] border rounded-xl py-3.5 px-4 text-sm text-white placeholder-white/15 focus:outline-none transition-colors ${
                  errors.cardNumber ? 'border-white/40' : 'border-white/[0.06] focus:border-white/20'
                }`}
                maxLength={19}
              />
              {errors.cardNumber && <p className="text-[10px] text-white/50 mt-1.5">{errors.cardNumber}</p>}
            </div>

            <div>
              <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">Cardholder Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={form.cardHolder}
                onChange={(e) => setForm({ ...form, cardHolder: e.target.value })}
                className={`w-full bg-white/[0.03] border rounded-xl py-3.5 px-4 text-sm text-white placeholder-white/15 focus:outline-none transition-colors ${
                  errors.cardHolder ? 'border-white/40' : 'border-white/[0.06] focus:border-white/20'
                }`}
              />
              {errors.cardHolder && <p className="text-[10px] text-white/50 mt-1.5">{errors.cardHolder}</p>}
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">Expiry</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={form.expiry}
                  onChange={(e) => setForm({ ...form, expiry: formatExpiry(e.target.value) })}
                  className={`w-full bg-white/[0.03] border rounded-xl py-3.5 px-4 text-sm text-white placeholder-white/15 focus:outline-none transition-colors ${
                    errors.expiry ? 'border-white/40' : 'border-white/[0.06] focus:border-white/20'
                  }`}
                  maxLength={5}
                />
                {errors.expiry && <p className="text-[10px] text-white/50 mt-1.5">{errors.expiry}</p>}
              </div>
              <div className="flex-1">
                <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">CVV</label>
                <input
                  type="password"
                  placeholder="•••"
                  value={form.cvv}
                  onChange={(e) => setForm({ ...form, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  className={`w-full bg-white/[0.03] border rounded-xl py-3.5 px-4 text-sm text-white placeholder-white/15 focus:outline-none transition-colors ${
                    errors.cvv ? 'border-white/40' : 'border-white/[0.06] focus:border-white/20'
                  }`}
                  maxLength={4}
                />
                {errors.cvv && <p className="text-[10px] text-white/50 mt-1.5">{errors.cvv}</p>}
              </div>
            </div>
          </div>
        )}

        {/* UPI Form */}
        {paymentMethod === 'upi' && (
          <div className="animate-fade-in" style={{ animationDelay: '120ms' }}>
            <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">UPI ID</label>
            <input
              type="text"
              placeholder="yourname@upi"
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              className={`w-full bg-white/[0.03] border rounded-xl py-3.5 px-4 text-sm text-white placeholder-white/15 focus:outline-none transition-colors ${
                errors.upiId ? 'border-white/40' : 'border-white/[0.06] focus:border-white/20'
              }`}
            />
            {errors.upiId && <p className="text-[10px] text-white/50 mt-1.5">{errors.upiId}</p>}
          </div>
        )}

        {/* Security Note */}
        <div className="flex items-center gap-3 mt-8 bg-white/[0.02] rounded-xl px-4 py-3 border border-white/[0.04]">
          <Lock size={14} className="text-white/20 flex-shrink-0" />
          <span className="text-[10px] text-white/20">
            Secured with 256-bit encryption. This is a demo — no real payment is processed.
          </span>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-16 lg:bottom-0 left-0 right-0 bg-black/90 backdrop-blur-2xl border-t border-white/[0.06] z-30">
        <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={handlePayment}
            disabled={processing}
            className="w-full bg-white text-black font-bold py-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-50 hover:bg-white/90 text-sm"
          >
            {processing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Lock size={16} />
                Pay ₹{totalPrice}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
