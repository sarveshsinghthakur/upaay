import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/authSlice';
import api from '../services/api';
import { Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      dispatch(loginSuccess(res.data));
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col px-4 sm:px-6 pt-16 sm:pt-24 pb-24 lg:pb-8 max-w-lg mx-auto">
      <div className="mb-10 animate-fade-in">
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Create Account</h1>
        <p className="text-sm text-white/25 mt-2">Sign up to start booking</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4 animate-fade-in" style={{ animationDelay: '60ms' }}>
        <div>
          <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">Full Name</label>
          <input
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-3.5 px-4 text-sm text-white placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors"
          />
        </div>

        <div>
          <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">Email</label>
          <input
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-3.5 px-4 text-sm text-white placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors"
          />
        </div>

        <div>
          <label className="text-[10px] text-white/30 mb-1.5 block uppercase tracking-wider font-medium">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-3.5 px-4 pr-11 text-sm text-white placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-white/50 bg-white/[0.04] px-4 py-3 rounded-xl border border-white/[0.06]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-white text-black font-bold py-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-50 hover:bg-white/90 text-sm mt-2"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <p className="text-xs text-white/20 text-center mt-8 animate-fade-in" style={{ animationDelay: '120ms' }}>
        Already have an account?{' '}
        <Link to="/login" className="text-white/60 font-semibold hover:text-white transition-colors">
          Sign In
        </Link>
      </p>
    </div>
  );
}
