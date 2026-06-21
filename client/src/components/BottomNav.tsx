import { NavLink, useLocation } from 'react-router-dom';
import { Home, Ticket, User, Heart } from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/my-bookings', icon: Ticket, label: 'Bookings' },
  { path: '/favorites', icon: Heart, label: 'Saved' },
  { path: '/login', icon: User, label: 'Profile' },
];

export default function BottomNav() {
  const location = useLocation();

  const hideOnPaths = ['/payment', '/booking-confirmed'];
  if (hideOnPaths.some((p) => location.pathname.startsWith(p))) return null;

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-xl border-t border-white/[0.06] z-50 safe-area-bottom">
      <div className="max-w-lg mx-auto flex items-center justify-around py-2 px-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 min-w-[60px] ${
                isActive
                  ? 'text-white'
                  : 'text-white/25 hover:text-white/50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-white/10' : ''}`}>
                  <item.icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
