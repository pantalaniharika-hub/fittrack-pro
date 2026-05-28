import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, Calendar, Clock, Sparkles, LogOut, ArrowRight, MessageSquare, 
  Send, Brain, Trophy, ShieldCheck, Heart, Activity, CheckCircle, XCircle 
} from 'lucide-react';
import { io } from 'socket.io-client';

export default function MemberDashboard() {
  const { logout, authFetch } = useAuth();
  const [profile, setProfile] = useState(null);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Chat state
  const [messages, setMessages] = useState([
    { id: '1', text: 'Hi! I am FitBot, your AI Gym Companion. Ask me anything about your workout, diet, or slot timing consistency!', sender: 'ai' }
  ]);
  const [inputText, setInputText] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Fetch Member Details & History
  const fetchDashboardData = async () => {
    try {
      // 1. Fetch current logged-in member profile
      const profRes = await authFetch('/auth/me');
      const profData = await profRes.json();
      
      if (profData.success) {
        // Fetch full member profile with relation details using member's ID
        const memberRes = await authFetch(`/members/${profData.user.id}`);
        const memberData = await memberRes.json();
        if (memberData.success) {
          setProfile(memberData.data);
        }
      }

      // 2. Fetch Personal Attendance history logs
      const historyRes = await authFetch('/attendance/my-history');
      const historyData = await historyRes.json();
      if (historyData.success) {
        setAttendanceLogs(historyData.data);
      }
    } catch (err) {
      console.error('Failed to load member portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Listen to real-time events via Socket.io to update check-in stats live!
    const socket = io('http://localhost:5001');
    
    socket.on('member_checkin', (data) => {
      if (profile && data.member.id === profile.id) {
        fetchDashboardData(); // Refresh history instantly
      }
    });

    socket.on('member_checkout', (data) => {
      if (profile && data.member.id === profile.id) {
        fetchDashboardData(); // Refresh history instantly
      }
    });

    return () => socket.disconnect();
  }, [profile?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // AI FitBot Chat Submit
  const handleChatSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage = { id: Math.random().toString(), text: inputText, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    const originalInput = inputText;
    setInputText('');
    setChatLoading(true);

    try {
      const res = await authFetch('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: originalInput })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, { id: Math.random().toString(), text: data.reply, sender: 'ai' }]);
      } else {
        setMessages(prev => [...prev, { id: Math.random().toString(), text: 'Sorry, FitBot is resting at the moment. Please try again in a bit!', sender: 'ai' }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { id: Math.random().toString(), text: 'Connection timed out. Check if your backend is running!', sender: 'ai' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleChipClick = (text) => {
    setInputText(text);
    // Submit query automatically in next tick
    setTimeout(() => {
      const form = document.getElementById('chat-form');
      if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }, 50);
  };

  // Generate Present/Absent calendar list for the past 14 active days
  const getRecentCalendar = () => {
    if (!profile) return [];
    
    const list = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Don't generate dates before member's joining date
      if (dateStr < profile.joiningDate) continue;

      const record = attendanceLogs.find(log => log.date === dateStr);
      
      list.push({
        date: dateStr,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: date.getDate(),
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        isPresent: !!record,
        record: record || null
      });
    }
    return list;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B11] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-12 h-12 rounded-2xl border-4 border-t-gym-accent border-slate-800 animate-spin" />
        <p className="text-sm font-semibold tracking-wider text-slate-400 uppercase">Opening Member Portal...</p>
      </div>
    );
  }

  const calendarDays = getRecentCalendar();

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 font-sans p-6 lg:p-8">
      {/* 1. Header Toolbar */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gym-accent flex items-center justify-center text-[#080B11] font-black shadow-lg shadow-lime-500/10">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="text-xl lg:text-2xl font-black font-display text-white leading-none mb-1">
              Member Workspace
            </h1>
            <p className="text-xs font-semibold text-gym-accent uppercase tracking-wider">
              FitTrack Pro Portal
            </p>
          </div>
        </div>

        <button 
          onClick={logout}
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-black rounded-xl border border-red-500/20 bg-red-500/10 hover:bg-red-500 hover:text-white dark:hover:text-[#080B11] transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </header>

      {/* 2. Grid Dashboard Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
        
        {/* Left Side: Profile, Metrics, and Attendance Calendar (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Card A: Member Profile & Timing Slot Banner */}
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row gap-6 items-center">
            {/* Ambient background glow */}
            <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gym-accent/5 filter blur-2xl" />
            
            <img 
              src={profile?.photoUrl} 
              alt={profile?.fullName} 
              className="relative w-24 h-24 rounded-2xl object-cover border border-slate-800 shadow-xl"
            />

            <div className="flex-1 text-center md:text-left space-y-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-lg text-[9px] font-extrabold uppercase bg-gym-accent/15 text-gym-accent border border-gym-accent/25 tracking-widest">
                  {profile?.status} Member
                </span>
                <h2 className="text-2xl font-black font-display text-white mt-2 leading-none">
                  {profile?.fullName}
                </h2>
                <p className="text-xs text-slate-400 mt-1 font-medium">{profile?.email}</p>
              </div>

              {/* Timing Slot Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-800 bg-[#0E1524]/60 text-xs font-semibold text-slate-300">
                <Clock className="w-3.5 h-3.5 text-gym-accent" />
                <span>Active Timing Slot: <strong className="text-white">{profile?.timingSlot}</strong></span>
              </div>
            </div>
          </div>

          {/* Card B: Biometrics Stats & BMI category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Height (cm)</span>
              <p className="text-2xl font-black text-white">{profile?.height || '--'}</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Weight (kg)</span>
              <p className="text-2xl font-black text-white">{profile?.weight || '--'}</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl text-center relative overflow-hidden flex flex-col justify-center items-center">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Physiological BMI</span>
              <span className="text-2xl font-black text-gym-accent leading-none">{profile?.bmi || 'N/A'}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase mt-1">
                {profile?.bmi ? (profile.bmi < 18.5 ? 'Underweight' : profile.bmi < 25 ? 'Healthy weight' : 'Overweight') : 'N/A'}
              </span>
            </div>
          </div>

          {/* Card C: Membership validity */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Membership Package</h3>
                <p className="text-xs text-slate-400 mt-0.5">Assigned Plan: <strong className="text-slate-200">{profile?.plan?.name || 'Standard Package'}</strong></p>
              </div>
            </div>
            <div className="text-right sm:text-right">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Valid Until</p>
              <p className="text-base font-black text-white mt-0.5">{profile?.expiryDate ? new Date(profile.expiryDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'Expired'}</p>
            </div>
          </div>

          {/* Card D: Attendance history Calendar / Grid (Present vs. Absent) */}
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <div>
              <h3 className="text-lg font-black text-white leading-none mb-1">Attendance Slot Tracker</h3>
              <p className="text-xs text-slate-400">Verifying check-in history matching your timing schedule.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-7 gap-3">
              {calendarDays.map((day, idx) => (
                <div 
                  key={idx} 
                  className={`p-3 rounded-2xl text-center border transition-all flex flex-col justify-between h-28 relative ${
                    day.isPresent 
                      ? 'bg-lime-500/5 border-lime-500/20 glow-green' 
                      : 'bg-red-500/5 border-red-500/10'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">{day.dayName}</span>
                    <p className="text-lg font-black text-white leading-none">{day.dayNum}</p>
                    <span className="text-[9px] text-slate-400">{day.month}</span>
                  </div>

                  {/* Present/Absent Badge Indicator */}
                  <div className="mt-2 flex justify-center">
                    {day.isPresent ? (
                      <span className="px-2 py-0.5 rounded-lg text-[8px] font-black uppercase bg-lime-500/15 text-lime-400 flex items-center gap-1 border border-lime-500/20">
                        <CheckCircle className="w-2.5 h-2.5" /> Present
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-lg text-[8px] font-black uppercase bg-red-500/15 text-red-400 flex items-center gap-1 border border-red-500/20">
                        <XCircle className="w-2.5 h-2.5" /> Absent
                      </span>
                    )}
                  </div>

                  {/* Workout minutes tool-tip */}
                  {day.isPresent && day.record?.durationMinutes && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-lime-500 text-[8px] font-black text-[#080B11] flex items-center justify-center shadow-md">
                      {day.record.durationMinutes}m
                    </span>
                  )}
                </div>
              ))}
            </div>
            
            {attendanceLogs.length > 0 && (
              <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Total check-ins logged: <strong className="text-white">{attendanceLogs.length} days</strong></span>
                <span>Hydration consistency: <strong className="text-gym-accent">100% Scientific</strong></span>
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Interactive AI FitBot Chat Assistant (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="glass-panel rounded-3xl h-[650px] flex flex-col justify-between overflow-hidden relative border border-gym-accent/15">
            {/* Chat header */}
            <div className="px-5 py-4 border-b border-slate-900 bg-[#0E1524]/60 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gym-accent/10 border border-gym-accent/25 text-gym-accent flex items-center justify-center shadow-md">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-white text-sm leading-none">FitBot AI</h3>
                  <span className="w-2 h-2 rounded-full bg-gym-accent animate-pulse" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">Your Personal Assistant</p>
              </div>
            </div>

            {/* Chat messages viewport */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[360px]">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed leading-normal ${
                    msg.sender === 'user'
                      ? 'bg-gym-accent text-[#080B11] font-black rounded-tr-none'
                      : 'bg-slate-900/60 text-slate-200 border border-slate-800 rounded-tl-none font-medium'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl rounded-tl-none px-4 py-3 text-xs flex items-center gap-2 text-slate-400">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span>FitBot is analyzing...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat interactive suggestion chips & input panel */}
            <div className="p-4 border-t border-slate-900 bg-[#0A0E17]/40 space-y-4">
              
              {/* Sugestion chips */}
              <div className="flex flex-wrap gap-2">
                <button 
                  type="button" 
                  onClick={() => handleChipClick('Analyze my BMI')}
                  className="py-1 px-2.5 rounded-lg border border-slate-800 bg-[#0E1524]/60 hover:border-gym-accent text-[10px] font-bold text-slate-400 hover:text-white transition-all duration-200"
                >
                  🥗 Analyze my BMI
                </button>
                <button 
                  type="button"
                  onClick={() => handleChipClick('Scientific workout split')}
                  className="py-1 px-2.5 rounded-lg border border-slate-800 bg-[#0E1524]/60 hover:border-gym-accent text-[10px] font-bold text-slate-400 hover:text-white transition-all duration-200"
                >
                  💪 Scientific Split
                </button>
                <button 
                  type="button"
                  onClick={() => handleChipClick('How to maintain timing slot')}
                  className="py-1 px-2.5 rounded-lg border border-slate-800 bg-[#0E1524]/60 hover:border-gym-accent text-[10px] font-bold text-slate-400 hover:text-white transition-all duration-200"
                >
                  🕒 Timing consistency
                </button>
              </div>

              {/* Chat Form */}
              <form id="chat-form" onSubmit={handleChatSubmit} className="flex gap-2 relative">
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask about diet, workout routines, slot tips..."
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-gym-accent transition-all duration-200"
                />
                <button 
                  type="submit" 
                  disabled={chatLoading}
                  className="p-3 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-bold shadow-lg shadow-lime-500/10 flex items-center justify-center transition-all duration-200"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
