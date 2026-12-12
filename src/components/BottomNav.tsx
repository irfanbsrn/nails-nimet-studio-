import { CalendarPlus, Home, Image, Sparkles, UserCheck } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Ana Sayfa', icon: Home },
  { to: '/hizmetler', label: 'Hizmetler', icon: Sparkles },
  { to: '/randevu', label: 'Randevu', icon: CalendarPlus, primary: true },
  { to: '/galeri', label: 'Galeri', icon: Image },
  { to: '/randevularim', label: 'Randevularım', icon: UserCheck },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-pink-100 pb-safe">
      <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
        {navItems.map(({ to, label, icon: Icon, primary }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-2xl transition-all ${
                primary
                  ? 'bg-pink-500 text-white px-3.5 py-2 -mt-4 shadow-lg shadow-pink-200'
                  : isActive
                  ? 'text-pink-600 font-semibold'
                  : 'text-stone-400 hover:text-pink-500'
              }`
            }
          >
            <Icon className={primary ? 'w-5 h-5' : 'w-5 h-5'} />
            <span className="text-[10px] tracking-tight">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
