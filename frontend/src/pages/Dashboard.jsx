import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { 
  Users, 
  Activity, 
  DollarSign, 
  TrendingUp, 
  ShieldCheck, 
  Hourglass,
  Clock,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { io } from 'socket.io-client';

export default function Dashboard() {
  const { authFetch } = useAuth();
  const [cards, setCards] = useState({
    totalMembers: 0,
    activeMembers: 0,
    todayAttendance: 0,
    trainerCount: 0,
    expiringMemberships: 0,
    monthlyRevenue: 0
  });

  const [charts, setCharts] = useState({
    revenueChart: [],
    growthChart: [],
    peakTimingChart: []
  });

  const [liveOccupancy, setLiveOccupancy] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all dashboard datasets
  const fetchDashboardData = async () => {
    try {
      // 1. Fetch Cards stats
      const cardRes = await authFetch('/reports/dashboard-cards');
      const cardData = await cardRes.json();
      if (cardData.success) {
        setCards(cardData.data);
      }

      // 2. Fetch Charts analytics
      const analyticsRes = await authFetch('/reports/analytics');
      const analyticsData = await analyticsRes.json();
      if (analyticsData.success) {
        setCharts(analyticsData.data);
      }

      // 3. Fetch Live Occupancy
      const occupancyRes = await authFetch('/attendance/live');
      const occupancyData = await occupancyRes.json();
      if (occupancyData.success) {
        setLiveOccupancy(occupancyData.data);
      }
    } catch (err) {
      console.error('Dashboard Fetch Failure:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Connect to WebSocket server for real-time check-in/out updates
    const socket = io('http://localhost:5000');
    socket.emit('join_dashboard');

    socket.on('member_checkin', (data) => {
      // Add member to active occupancy lists
      const checkinRecord = {
        id: data.attendance.id,
        checkIn: data.attendance.checkIn,
        member: data.member
      };
      
      setLiveOccupancy(prev => [checkinRecord, ...prev]);
      
      // Increment today's count
      setCards(prev => ({ 
        ...prev, 
        todayAttendance: prev.todayAttendance + 1 
      }));
    });

    socket.on('member_checkout', (data) => {
      // Remove member from active occupancy list
      setLiveOccupancy(prev => prev.filter(item => item.member.id !== data.member.id));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Manual Check-out Trigger
  const handleManualCheckout = async (memberId) => {
    try {
      const res = await authFetch('/attendance/checkout', {
        method: 'POST',
        body: JSON.stringify({ memberId })
      });
      const result = await res.json();
      if (result.success) {
        // Local list will auto-remove via websocket broadcast trigger
      }
    } catch (err) {
      console.error('Manual Checkout Failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 rounded-2xl border-4 border-t-gym-accent border-slate-800 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Welcome banner with status pulse */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black font-display tracking-tight text-white leading-none mb-2">
            Operations Workspace
          </h2>
          <p className="text-sm font-medium text-slate-400">
            Real-time operations center for facility attendance, payments, and biometrics.
          </p>
        </div>

        {/* Live Occupancy Status pulse */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl border border-gym-accent/20 bg-gym-accent/5 glow-green">
          <span className="w-2.5 h-2.5 rounded-full bg-gym-accent pulse-badge" />
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            {liveOccupancy.length} Members Active inside Gym
          </span>
        </div>
      </div>

      {/* Grid of 6 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
        <StatCard
          title="Active Members"
          value={cards.activeMembers}
          icon={Users}
          trend="+12%"
          colorClass="text-gym-accent bg-gym-accent/5 border-gym-accent/20"
        />
        <StatCard
          title="Today Attendance"
          value={cards.todayAttendance}
          icon={Activity}
          trend="+18%"
          colorClass="text-blue-500 bg-blue-500/5 border-blue-500/20"
        />
        <StatCard
          title="Total Members"
          value={cards.totalMembers}
          icon={ShieldCheck}
          trend="+5%"
          colorClass="text-purple-500 bg-purple-500/5 border-purple-500/20"
        />
        <StatCard
          title="Monthly Revenue"
          value={`₹${cards.monthlyRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend="+14%"
          colorClass="text-lime-500 bg-lime-500/5 border-lime-500/20"
        />
        <StatCard
          title="Expiring Passes"
          value={cards.expiringMemberships}
          icon={Hourglass}
          trend="Critical"
          trendType="down"
          colorClass="text-orange-500 bg-orange-500/5 border-orange-500/20"
        />
        <StatCard
          title="Active Trainers"
          value={cards.trainerCount}
          icon={Clock}
          colorClass="text-cyan-500 bg-cyan-500/5 border-cyan-500/20"
        />
      </div>

      {/* Analytical Charts Block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Revenue Chart Area (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-white mb-1">Revenue Stream (INR)</h3>
              <p className="text-xs text-slate-400">Comparing gross receipts including 18% GST billing.</p>
            </div>
            <TrendingUp className="w-5 h-5 text-gym-accent" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.revenueChart}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A3E635" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#A3E635" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1E293B', 
                    borderRadius: '12px', 
                    border: '1px solid #334155',
                    color: '#FFF',
                    fontSize: '12px' 
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#A3E635" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Peak Gym Timings Chart (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-white mb-1">Peak Gym Hours Analysis</h3>
              <p className="text-xs text-slate-400">Aggregated hourly check-ins distribution.</p>
            </div>
            <Clock className="w-5 h-5 text-gym-accent" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.peakTimingChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1E293B', 
                    borderRadius: '12px', 
                    border: '1px solid #334155',
                    color: '#FFF',
                    fontSize: '12px' 
                  }} 
                />
                <Bar dataKey="attendance" fill="#22D3EE" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Real-time Occupancy Live Feed Ticker */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white mb-1">Members Active inside Gym</h3>
            <p className="text-xs text-slate-400">Currently checked-in members with active session timers.</p>
          </div>
          <span className="px-3 py-1 text-xs rounded-full font-bold bg-[#A3E635]/15 text-gym-accent uppercase tracking-wider">
            {liveOccupancy.length} Active
          </span>
        </div>

        {/* Occupancy Table Grid */}
        <div className="overflow-x-auto">
          {liveOccupancy.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <Activity className="w-10 h-10 text-slate-600 animate-pulse-slow mb-3" />
              <p className="text-sm font-semibold text-slate-400">The Gym floor is quiet right now.</p>
              <p className="text-xs text-slate-500 mt-1">Check-in members using ID or simulated QR codes in the Attendance module!</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Member Name</th>
                  <th className="px-6 py-4">Phone Number</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Check-In Time</th>
                  <th className="px-6 py-4">Duration Inside</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {liveOccupancy.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-900/30 transition-all">
                    {/* User info */}
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img 
                        src={record.member.photoUrl} 
                        alt={record.member.fullName} 
                        className="w-9 h-9 rounded-full object-cover border border-slate-800" 
                      />
                      <span className="font-semibold text-white">{record.member.fullName}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono text-xs">
                      {record.member.phone}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase bg-lime-500/10 text-lime-400 border border-lime-500/20">
                        {record.member.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono text-xs">
                      {new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-xs font-medium">
                      {/* Estimate running duration */}
                      {Math.round((new Date().getTime() - new Date(record.checkIn).getTime()) / (60 * 1000))} mins
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleManualCheckout(record.member.id)}
                        className="py-1.5 px-3 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500 text-white dark:hover:text-[#080B11] text-xs font-bold transition-all duration-200"
                      >
                        Force Check-Out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
