import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message || 'Incorrect email or password.');
    }
  };

  // Helper for quick login testing
  const handleQuickLogin = (role) => {
    if (role === 'admin') {
      setEmail('owner@fittrackpro.com');
      setPassword('gymowner123');
    } else {
      setEmail('sarah@fittrackpro.com');
      setPassword('trainer123');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#080B11] text-slate-100 overflow-hidden font-sans">
      {/* Left Column: Login Console */}
      <div className="lg:col-span-5 flex flex-col justify-between p-8 lg:p-12 xl:p-16 border-r border-slate-900 bg-[#0C1220]/30 z-10">
        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gym-accent flex items-center justify-center text-[#080B11] font-black shadow-md shadow-lime-500/20">
            <Sparkles className="w-4 h-4 fill-current" />
          </div>
          <h1 className="text-lg font-black font-display tracking-tight text-white">
            FitTrack <span className="text-gym-accent">Pro</span>
          </h1>
        </div>

        {/* Login Form Card */}
        <div className="max-w-md w-full mx-auto my-12">
          <h2 className="text-2xl font-black font-display tracking-tight text-white mb-2">
            Welcome back!
          </h2>
          <p className="text-sm text-slate-400 mb-8 font-medium">
            Access your FitTrack Pro workspace console to manage your facility.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Mail className="w-4.5 h-4.5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@fittrackpro.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-gym-accent focus:ring-1 focus:ring-gym-accent/25 transition-all duration-200"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-gym-accent focus:ring-1 focus:ring-gym-accent/25 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error alerts */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-red-400 text-xs leading-normal">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-sm transition-all duration-200 shadow-lg shadow-lime-500/15 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 rounded-full border-2 border-t-[#080B11] border-slate-400 animate-spin" />
              ) : (
                'Sign In to Dashboard'
              )}
            </button>
          </form>

          {/* New Member Registration linkage */}
          <p className="text-center text-xs text-slate-400 mt-5 font-medium">
            New Gym Member?{' '}
            <Link to="/register" className="text-gym-accent hover:underline font-bold">
              Register & Sign Up Here
            </Link>
          </p>

          {/* Quick-Login Testing helper */}
          <div className="mt-8 pt-8 border-t border-slate-900 space-y-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
              Quick Sandbox Credentials
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="py-2.5 px-3 rounded-xl border border-slate-800 bg-[#121A2C]/20 hover:border-gym-accent hover:bg-gym-accent/5 transition-all text-xs font-bold text-slate-300 text-center"
              >
                Sign In as Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('trainer')}
                className="py-2.5 px-3 rounded-xl border border-slate-800 bg-[#121A2C]/20 hover:border-gym-accent hover:bg-gym-accent/5 transition-all text-xs font-bold text-slate-300 text-center"
              >
                Sign In as Trainer
              </button>
            </div>
          </div>
        </div>

        {/* Footer legal copy */}
        <p className="text-center text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
          FitTrack Pro v1.0.0 © 2026. All rights reserved.
        </p>
      </div>

      {/* Right Column: Beautiful Graphic Hero Splash (Vibrant, high-contrast dark overlay) */}
      <div className="hidden lg:col-span-7 relative bg-slate-950 flex flex-col justify-end p-16 overflow-hidden">
        {/* Background Image overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 mix-blend-luminosity scale-105"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1200')` }}
        />
        {/* Deep cyan/purple gradient glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080B11] via-[#080B11]/50 to-transparent" />
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-gym-accent/10 filter blur-3xl" />

        <div className="relative z-10 max-w-xl">
          <span className="px-3 py-1 rounded-full border border-gym-accent/25 bg-gym-accent/5 text-[10px] font-black uppercase text-gym-accent tracking-widest mb-4 inline-block">
            Professional Gym Operations SaaS
          </span>
          <h3 className="text-4xl xl:text-5xl font-black font-display tracking-tight text-white leading-tight mb-4">
            TRANSFORM YOUR GYM,<br />
            <span className="text-gym-accent">ELEVATE YOUR SERVICE.</span>
          </h3>
          <p className="text-base text-slate-300 leading-relaxed font-medium">
            A production-ready environment that handles real-time Member Attendance tracking, QR code check-ins, automated GST billing, instructor schedules, biometrics, and local physiological AI plans.
          </p>

          {/* Highlights grid */}
          <div className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t border-slate-800">
            <div>
              <p className="text-2xl font-black font-display text-white leading-none mb-1">100%</p>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Real-Time Sync</p>
            </div>
            <div>
              <p className="text-2xl font-black font-display text-white leading-none mb-1">Instant</p>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">GST Invoicing</p>
            </div>
            <div>
              <p className="text-2xl font-black font-display text-white leading-none mb-1">Offline-Ready</p>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">SQLite DB File</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
