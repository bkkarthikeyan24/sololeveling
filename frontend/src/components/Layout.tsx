import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, Bell, LogOut, Medal, ScrollText, Shield, Skull, Trees } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: Shield },
  { to: '/quests', label: 'Quests', icon: ScrollText },
  { to: '/skills', label: 'Skills', icon: Trees },
  { to: '/achievements', label: 'Achievements', icon: Medal },
  { to: '/challenges', label: 'Bosses', icon: Skull },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-void/95 p-2 backdrop-blur md:inset-y-0 md:left-0 md:right-auto md:w-64 md:border-r md:border-t-0 md:p-5">
        <div className="mb-8 hidden md:block">
          <p className="text-xs uppercase tracking-[.35em] text-cyan">System</p>
          <h1 className="text-2xl font-black">Solo Leveling</h1>
        </div>
        <nav className="flex justify-around gap-1 md:block md:space-y-2">
          {nav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-3 text-sm transition ${
                  isActive ? 'bg-cyan/15 text-cyan shadow-neon' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              <span className="hidden md:inline">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <button onClick={signOut} className="mt-8 hidden w-full items-center gap-3 rounded-md px-3 py-3 text-sm text-slate-300 hover:bg-white/5 md:flex">
          <LogOut className="h-5 w-5" /> Log out
        </button>
      </aside>
      <main className="pb-24 md:ml-64 md:pb-0">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-void/75 px-4 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs uppercase tracking-[.28em] text-violet">Hunter Profile</p>
            <h2 className="text-xl font-bold">{user?.username}</h2>
          </div>
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-cyan" />
            <div className="grid h-11 w-11 place-items-center rounded-md bg-gradient-to-br from-cyan/30 to-violet/30 font-black text-cyan">
              {user?.rank}
            </div>
            <button
              type="button"
              onClick={signOut}
              aria-label="Log out"
              className="grid h-11 w-11 place-items-center rounded-md text-slate-300 transition hover:bg-white/5 hover:text-cyan"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
