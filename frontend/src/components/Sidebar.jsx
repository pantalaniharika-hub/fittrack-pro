import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  CreditCard, 
  ShieldAlert, 
  Sparkles, 
  TrendingUp, 
  LogOut,
  Dumbbell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();

  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['admin', 'trainer'] },
    { name: 'Members', path: '/members', icon: Users, roles: ['admin', 'trainer'] },
    { name: 'Attendance Logs', path: '/attendance', icon: Clock, roles: ['admin', 'trainer'] },
    { name: 'Billing & Payments', path: '/payments', icon: CreditCard, roles: ['admin'] },
    { name: 'Trainers Roster', path: '/trainers', icon: ShieldAlert, roles: ['admin'] },
    { name: 'Workout AI', path: '/workout-ai', icon: Dumbbell, roles: ['admin', 'trainer'] },
    { name: 'Reports Center', path: '/reports', icon: TrendingUp, roles: ['admin'] },
  ];

  return (
    <aside className="w-64 fixed inset-y-0 left-0 z-20 flex flex-col bg-white dark:bg-[#0C1220] border-r border-slate-200 dark:border-slate-800 transition-all duration-300">
      {/* Brand Logo Header */}
      <div className="flex items-center gap-3 px-6 h-20 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gym-accent text-[#080B11] font-extrabold shadow-lg shadow-lime-500/20">
          <Sparkles className="w-5 h-5 fill-current" />
        </div>
        <div>
          <h1 className="text-xl font-black font-display tracking-tight text-slate-800 dark:text-white leading-none">
            FitTrack <span className="text-gym-accent">Pro</span>
          </h1>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-widest uppercase">
            Gym SaaS Portal
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {links.map((link) => {
          // If link role is restricted, skip render
          if (user && !link.roles.includes(user.role)) return null;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `
                flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium sidebar-link
                ${isActive 
                  ? 'bg-gym-accent text-[#080B11] font-bold shadow-md shadow-lime-400/10' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                }
              `}
            >
              <link.icon className="w-5 h-5 flex-shrink-0" />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Session profile Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10">
        <div className="flex items-center gap-3 px-2 py-1.5 mb-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center text-slate-600 dark:text-slate-300 font-extrabold text-sm">
            {user ? user.name[0].toUpperCase() : 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 dark:text-white truncate leading-none mb-1">
              {user ? user.name : 'Gym Admin'}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 capitalize truncate">
              {user ? user.role : 'Staff'}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center justify-center gap-2.5 w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out Session</span>
        </button>
      </div>
    </aside>
  );
}
