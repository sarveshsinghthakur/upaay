import { NavLink } from 'react-router-dom';
import { Home, Ticket, User, Heart, Search, Film } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/my-bookings', icon: Ticket, label: 'My Bookings' },
  { path: '/favorites', icon: Heart, label: 'Favorites' },
  { path: '/login', icon: User, label: 'Profile' },
];

export default function Sidebar() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const user = useSelector((state: RootState) => state.auth.user);

  return (
    <aside className="hidden lg:flex flex-col w-[260px] min-h-screen border-r border-white/[0.06] bg-surface-1 sticky top-0 h-screen">
      {/* Logo */}
      <div className="px-6 pt-8 pb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <Film size={20} className="text-black" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">CineBook</h1>
            <p className="text-[10px] text-white/30 tracking-widest uppercase">Movie Tickets</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
          <input
            type="text"
            placeholder="Search movies..."
            className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-black'
                    : 'text-white/40 hover:text-white hover:bg-white/[0.04]'
                }`
              }
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User */}
      <div className="px-4 pb-6">
        {isAuthenticated ? (
          <div className="flex items-center gap-3 px-4 py-3 bg-white/[0.03] rounded-xl border border-white/[0.06]">
            <div className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center">
              <span className="text-sm font-semibold text-white">
                {user?.name?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-white/30 truncate">{user?.email}</p>
            </div>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="flex items-center justify-center gap-2 w-full py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-white/90 transition-colors"
          >
            Sign In
          </NavLink>
        )}
      </div>
    </aside>
  );
}
