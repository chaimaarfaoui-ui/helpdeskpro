import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LifeBuoy, LogOut, Menu, Ticket, UserCircle, Users, Wrench, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import type { Role } from '../types';

const links: { to: string; label: string; icon: typeof Ticket; roles?: Role[] }[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tickets', label: 'Tickets', icon: Ticket },
  { to: '/users', label: 'Users', icon: Users, roles: ['ADMIN'] },
  { to: '/technicians', label: 'Technicians', icon: Wrench, roles: ['ADMIN'] },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex items-center gap-2 px-6 py-5 text-lg font-semibold text-white">
        <LifeBuoy className="h-6 w-6 text-blue-400" /> HelpDesk Pro
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {links.filter((l) => !l.roles || (user && l.roles.includes(user.role))).map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            <l.icon className="h-5 w-5" /> {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-navy-700 p-4">
        <p className="truncate text-sm font-medium text-white">{user?.fullName}</p>
        <p className="mb-3 text-xs text-slate-400">{user?.role}</p>
        <button
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-navy-800"
          onClick={() => { logout(); navigate('/login'); }}
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 w-64">{sidebar}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64">{sidebar}</div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <span className="font-semibold text-navy-900">HelpDesk Pro</span>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
