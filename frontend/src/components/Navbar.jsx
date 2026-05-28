import React, { useState, useEffect, useRef } from 'react';
import { Bell, Search, Sparkles, AlertCircle, Volume2, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { io } from 'socket.io-client';

export default function Navbar() {
  const { user, authFetch } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch initial notifications
  const fetchNotifications = async () => {
    try {
      const res = await authFetch('/notifications');
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Listen to real-time events via Socket.io
    const socket = io('http://localhost:5000');
    
    socket.on('connect', () => {
      console.log('Navbar WebSocket connected.');
    });

    // Real-time check-in alerts
    socket.on('member_checkin', (data) => {
      const newAlert = {
        id: Math.random().toString(),
        title: 'Live Check-In Verified',
        message: `${data.member.fullName} has scanned in. Plan: ${data.member.planName}.`,
        type: 'attendance',
        isRead: false,
        createdAt: new Date().toISOString()
      };
      setNotifications(prev => [newAlert, ...prev]);
    });

    // Real-time global circulars
    socket.on('new_announcement', (alert) => {
      setNotifications(prev => [alert, ...prev]);
    });

    // Clear socket on unmount
    return () => {
      socket.disconnect();
    };
  }, []);

  // Close dropdown on clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = async () => {
    try {
      // Mark local unread as read
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setShowDropdown(false);
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="h-20 fixed top-0 right-0 left-64 z-10 flex items-center justify-between px-8 bg-white/80 dark:bg-[#080B11]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-all duration-300">
      {/* Search Bar Input */}
      <div className="relative w-80">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          placeholder="Search members, check-ins, receipts..."
          className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-gym-accent dark:focus:border-gym-accent transition-all duration-200"
        />
      </div>

      {/* Control Tools Panel */}
      <div className="flex items-center gap-4">
        {/* Active Clock Indicator */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Calendar className="w-3.5 h-3.5 text-gym-accent" />
          <span>{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
        </div>

        {/* Theme Toggler */}
        <ThemeToggle />

        {/* WebSocket Notifications Center Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-gym-accent hover:border-gym-accent dark:hover:border-gym-accent dark:hover:text-gym-accent transition-all duration-200"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-[10px] font-black text-white flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Expanded Alerts Popover */}
          {showDropdown && (
            <div className="absolute right-0 mt-3 w-96 rounded-2xl glass-panel shadow-2xl overflow-hidden z-30 animate-fade-in">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-800 dark:text-white">Notifications Panel</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs font-semibold text-gym-accent hover:underline"
                  >
                    Clear All Alerts
                  </button>
                )}
              </div>

              {/* Notification Item Scroll View */}
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/40">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 px-4 text-center text-slate-400 dark:text-slate-500">
                    <Bell className="w-8 h-8 stroke-[1.5] mb-2 text-slate-300 dark:text-slate-700" />
                    <p className="text-xs">All caught up! No recent alerts.</p>
                  </div>
                ) : (
                  notifications.map((alert) => (
                    <div 
                      key={alert.id} 
                      className={`p-4 transition-all duration-150 flex gap-3 ${alert.isRead ? 'opacity-70 bg-transparent' : 'bg-gym-accent/5 dark:bg-gym-accent/5'}`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {alert.type === 'expiry' && <AlertCircle className="w-4.5 h-4.5 text-orange-500" />}
                        {alert.type === 'payment' && <AlertCircle className="w-4.5 h-4.5 text-red-500" />}
                        {alert.type === 'announcement' && <Volume2 className="w-4.5 h-4.5 text-blue-500" />}
                        {alert.type === 'attendance' && <Sparkles className="w-4.5 h-4.5 text-lime-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                          {alert.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {alert.message}
                        </p>
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block">
                          {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />

        {/* Profile Chip */}
        <div className="flex items-center gap-3 pl-1">
          <div className="flex flex-col text-right">
            <span className="text-sm font-semibold text-slate-800 dark:text-white leading-none">
              {user ? user.name : 'Gym Admin'}
            </span>
            <span className="text-[10px] text-gym-accent font-bold uppercase tracking-wider mt-1">
              {user ? user.role : 'Admin'}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gym-accent/10 border border-gym-accent/20 text-gym-accent font-extrabold flex items-center justify-center text-sm shadow-md">
            {user ? user.name[0].toUpperCase() : 'A'}
          </div>
        </div>
      </div>
    </header>
  );
}
