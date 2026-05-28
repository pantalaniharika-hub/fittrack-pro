import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Clock, Search, CheckCircle2, XCircle, Volume2, Sparkles, AlertTriangle, Info } from 'lucide-react';
import { io } from 'socket.io-client';

export default function Attendance() {
  const { authFetch } = useAuth();
  
  const [identifier, setIdentifier] = useState('');
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    totalCheckins: 0,
    activeInside: 0,
    checkOuts: 0,
    averageWorkoutMinutes: 0,
    lateNightCount: 0,
    lateNightMembers: []
  });
  
  const [loading, setLoading] = useState(true);

  // Check-In verification Modal state
  const [verification, setVerification] = useState({
    show: false,
    success: false,
    message: '',
    member: null
  });

  // Sound Engine using Web Audio API
  const playSound = (type) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      if (type === 'success') {
        // High frequency pleasant chime
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.25);
      } else {
        // Low frequency alarm buzz
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn('Audio Context failed to boot:', e);
    }
  };

  const fetchAttendanceData = async () => {
    try {
      const logsRes = await authFetch('/attendance/today');
      const logsData = await logsRes.json();
      if (logsData.success) setLogs(logsData.data);

      const statsRes = await authFetch('/attendance/stats');
      const statsData = await statsRes.json();
      if (statsData.success) setStats(statsData.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceData();

    // Listen to live socket events to keep lists in sync
    const socket = io('http://localhost:5001');
    
    socket.on('member_checkin', () => {
      fetchAttendanceData(); // Reload stats and list
    });

    socket.on('member_checkout', () => {
      fetchAttendanceData(); // Reload stats and list
    });

    return () => socket.disconnect();
  }, []);

  const handleCheckInSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) return;

    // Smart-recognize scan method based on user input
    let recognizedMethod = 'MemberID';
    if (identifier.includes('@')) {
      recognizedMethod = 'Phone'; // backend maps these robustly
    } else if (/[0-9]/.test(identifier) && identifier.length > 5) {
      recognizedMethod = 'Phone';
    } else {
      recognizedMethod = 'QR';
    }

    try {
      const res = await fetch('http://localhost:5001/api/attendance/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ identifier: identifier.trim(), method: recognizedMethod })
      });
      const result = await res.json();

      if (result.success) {
        playSound('success');
        setVerification({
          show: true,
          success: true,
          message: result.message,
          member: result.member
        });
        setIdentifier(''); // Clear scanner console input
      } else {
        playSound('error');
        setVerification({
          show: true,
          success: false,
          message: result.message || 'Check-in validation failure.',
          member: result.member || null
        });
      }
    } catch (err) {
      playSound('error');
      alert('Local API check-in processing failure.');
    }
  };

  const handleManualCheckout = async (memberId) => {
    try {
      const res = await authFetch('/attendance/checkout', {
        method: 'POST',
        body: JSON.stringify({ memberId })
      });
      const result = await res.json();
      if (result.success) {
        playSound('success');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black font-display text-white">Attendance Operations</h2>
        <p className="text-sm text-slate-400">Scan QR codes, enter member IDs, Gmail addresses, or mobile numbers to log entry.</p>
      </div>

      {/* Grid: Console on Left, Stats on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left pane: Quick Check-in Console terminal (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl glow-green flex flex-col justify-between min-h-[300px]">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-5">
              <Volume2 className="w-5 h-5 text-gym-accent" />
              <h3 className="font-bold text-sm text-white">Universal Scan Terminal</h3>
            </div>

            <form onSubmit={handleCheckInSubmit} className="space-y-5">
              {/* Universal Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Scan QR / Enter Member ID, Gmail, or Phone
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Search className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. member@gmail.com or +91 99999..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-650 text-sm focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="flex items-start gap-1.5 p-3 rounded-xl border border-slate-850 bg-slate-950/20 text-[10px] text-slate-450 leading-normal">
                  <Info className="w-4 h-4 text-gym-accent flex-shrink-0 mt-0.5" />
                  <span>The terminal accepts Member IDs, Email Addresses, or Phone Numbers interchangeably and validates them automatically in the database.</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-xs transition shadow-lg shadow-lime-500/15 uppercase tracking-wider"
              >
                Log Attendance check-in
              </button>
            </form>
          </div>

          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider text-center pt-4 border-t border-slate-800/40 mt-4">
            🔊 Sound feedback active (Chime beep/buzz)
          </div>
        </div>

        {/* Right pane: Today's Stats widgets (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-4">
          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-36">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Check-Ins Today</span>
            <p className="text-3xl font-black font-display text-white mt-2">{stats.totalCheckins}</p>
            <span className="text-[10px] text-slate-450 mt-1 block">Accumulated gross entries today</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-36 border border-cyan-500/15">
            <span className="text-[10px] font-bold text-slate-550 uppercase tracking-wider text-cyan-400">Gym Occupancy</span>
            <p className="text-3xl font-black font-display text-cyan-400 mt-2">{stats.activeInside}</p>
            <span className="text-[10px] text-slate-450 mt-1 block">Members working out right now</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-36">
            <span className="text-[10px] font-bold text-slate-550 uppercase tracking-wider">Avg Workout Duration</span>
            <p className="text-3xl font-black font-display text-white mt-2">{stats.averageWorkoutMinutes} <span className="text-sm font-normal text-slate-500">mins</span></p>
            <span className="text-[10px] text-slate-450 mt-1 block">Daily session length average</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-36 border border-orange-500/15">
            <span className="text-[10px] font-bold text-slate-550 uppercase tracking-wider text-orange-400">Late Night Entries</span>
            <p className="text-3xl font-black font-display text-orange-400 mt-2">{stats.lateNightCount}</p>
            <span className="text-[10px] text-slate-450 mt-1 block">Check-ins logged past 9:00 PM</span>
          </div>
        </div>
      </div>

      {/* Today logs database directory */}
      <div className="glass-panel rounded-2xl overflow-hidden mt-8">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/10">
          <div>
            <h3 className="text-base font-bold text-white">Daily Attendance Sheet</h3>
            <p className="text-xs text-slate-400">Roster of check-ins and check-outs logged today.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-8 h-8 rounded-full border-2 border-t-gym-accent border-slate-800 animate-spin" />
            </div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <Clock className="w-10 h-10 text-slate-700 animate-pulse-slow mb-3" />
              <p className="text-sm font-semibold text-slate-400">No attendance registered today yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Member Name</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4">Check-In</th>
                  <th className="px-6 py-4">Check-Out</th>
                  <th className="px-6 py-4">Workout Length</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/30 transition">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img 
                        src={log.member ? log.member.photoUrl : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'} 
                        alt="Member" 
                        className="w-8 h-8 rounded-full object-cover border border-slate-800" 
                      />
                      <span className="font-semibold text-white">
                        {log.member ? log.member.fullName : 'Anonymous Member'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[9px] font-mono text-slate-400 font-bold">
                        {log.method}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-300">
                      {new Date(log.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-350">
                      {log.checkOut 
                        ? new Date(log.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) 
                        : <span className="text-gym-accent font-sans font-bold flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-gym-accent animate-ping" />
                            Active Inside
                          </span>
                      }
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-xs font-semibold">
                      {log.checkOut ? `${log.durationMinutes} minutes` : 'In Progress'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {!log.checkOut && log.member && (
                        <button
                          onClick={() => handleManualCheckout(log.member.id)}
                          className="py-1 px-2.5 rounded border border-red-500/20 bg-red-500/10 hover:bg-red-500 text-white dark:hover:text-[#080B11] text-[10px] font-extrabold uppercase transition-all duration-200"
                        >
                          Check-Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Verification Dialog Modal */}
      {verification.show && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl glass-panel shadow-2xl p-6 text-center animate-fade-in text-slate-100 border border-slate-800">
            {verification.success ? (
              <div className="flex flex-col items-center">
                <div className="p-3 rounded-full bg-lime-500/10 text-lime-400 mb-4">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-black font-display text-white tracking-tight">Access Granted</h3>
                <p className="text-xs text-lime-400 font-bold uppercase tracking-wider mt-1">{verification.message}</p>
                
                {verification.member && (
                  <div className="mt-6 border-t border-slate-850 pt-5 w-full space-y-4">
                    <img 
                      src={verification.member.photoUrl} 
                      alt="Verified" 
                      className="w-24 h-24 rounded-full object-cover border-4 border-slate-800 mx-auto" 
                    />
                    <div>
                      <p className="text-lg font-black text-white">{verification.member.fullName}</p>
                      <p className="text-xs text-slate-400 font-medium">Assigned Package: {verification.member.plan?.name || 'Standard Subscription'}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                      <div className="p-2.5 rounded-xl border border-slate-850 bg-slate-950/20">
                        <span className="text-[10px] text-slate-500 font-bold uppercase">Membership Expiry</span>
                        <p className="font-mono font-bold text-white mt-0.5">{verification.member.expiryDate}</p>
                      </div>
                      <div className="p-2.5 rounded-xl border border-slate-850 bg-slate-950/20">
                        <span className="text-[10px] text-slate-500 font-bold uppercase">Biometric Status</span>
                        <p className="font-bold text-gym-accent mt-0.5">BMI: {verification.member.bmi || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="p-3 rounded-full bg-red-500/10 text-red-500 mb-4">
                  <XCircle className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-black font-display text-red-500 tracking-tight">Access Denied</h3>
                <p className="text-xs text-red-400 font-bold mt-1 max-w-xs">{verification.message}</p>

                {verification.member && (
                  <div className="mt-6 border-t border-slate-850 pt-5 w-full space-y-4">
                    <img 
                      src={verification.member.photoUrl} 
                      alt="Verified" 
                      className="w-24 h-24 rounded-full object-cover border-4 border-slate-850 mx-auto grayscale opacity-50" 
                    />
                    <div>
                      <p className="text-lg font-black text-white">{verification.member.fullName}</p>
                      <p className="text-xs text-red-400 font-bold uppercase tracking-wider mt-0.5">Status: {verification.member.status}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setVerification(prev => ({ ...prev, show: false }))}
              className="mt-8 w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition"
            >
              Acknowledge & Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
