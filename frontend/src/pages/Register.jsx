import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, User, Phone, Height, Ruler, Activity, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Register() {
  const { API_URL, login } = useAuth();
  const navigate = useNavigate();

  // Form parameters
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('male');
  const [timingSlot, setTimingSlot] = useState('Morning: 06:00 AM - 08:00 AM');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [fitnessGoals, setFitnessGoals] = useState('Muscle Building');
  const [password, setPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          password,
          gender,
          timingSlot,
          height: height ? parseFloat(height) : null,
          weight: weight ? parseFloat(weight) : null,
          fitnessGoals
        })
      });

      const data = await response.json();
      setLoading(false);

      if (data.success) {
        // Automatically perform login context synchronization
        localStorage.setItem('token', data.token);
        // Force refresh session by calling login or redirecting directly
        navigate('/member-dashboard');
        window.location.reload(); // Refresh session states
      } else {
        setError(data.message || 'Registration failed. Please check your details.');
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setError('Connection failed. Make sure your local backend server is running!');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#080B11] text-slate-100 font-sans overflow-y-auto">
      {/* Left Column: Register Form View */}
      <div className="lg:col-span-6 flex flex-col justify-between p-8 lg:p-12 xl:p-16 border-r border-slate-900 bg-[#0C1220]/30">
        
        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gym-accent flex items-center justify-center text-[#080B11] font-black shadow-md shadow-lime-500/20">
            <Sparkles className="w-4 h-4 fill-current" />
          </div>
          <h1 className="text-lg font-black font-display tracking-tight text-white">
            FitTrack <span className="text-gym-accent">Pro</span>
          </h1>
        </div>

        {/* Form area */}
        <div className="max-w-xl w-full mx-auto my-10">
          <h2 className="text-2xl font-black font-display tracking-tight text-white mb-1">
            Create Gym Member Account
          </h2>
          <p className="text-xs text-slate-400 mb-8 font-medium">
            Self-register to get instant portal access, scientific AI coaches, and track your check-ins.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Grid for demogaphics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Kabir Sharma"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-gym-accent transition-all duration-250"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kabir@gmail.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-gym-accent transition-all duration-250"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98888 11111"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-gym-accent transition-all duration-250"
                  />
                </div>
              </div>

              {/* Gender Selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 text-xs focus:outline-none focus:border-gym-accent transition-all"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Preferred Timing Slot */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gym Timing Slot</label>
                <select
                  value={timingSlot}
                  onChange={(e) => setTimingSlot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 text-xs focus:outline-none focus:border-gym-accent transition-all"
                >
                  <option value="Morning: 06:00 AM - 08:00 AM">Morning: 06:00 AM - 08:00 AM</option>
                  <option value="Morning: 08:00 AM - 10:00 AM">Morning: 08:00 AM - 10:00 AM</option>
                  <option value="Evening: 05:00 PM - 07:00 PM">Evening: 05:00 PM - 07:00 PM</option>
                  <option value="Night: 08:00 PM - 10:00 PM">Night: 08:00 PM - 10:00 PM</option>
                </select>
              </div>

              {/* Fitness Goals */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fitness Goals</label>
                <select
                  value={fitnessGoals}
                  onChange={(e) => setFitnessGoals(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 text-xs focus:outline-none focus:border-gym-accent transition-all"
                >
                  <option value="Muscle Building">Muscle Building & Strength</option>
                  <option value="Weight Loss">Weight Loss & Cardio</option>
                  <option value="General Stamina">Stamina & Athleticism</option>
                </select>
              </div>

              {/* Height */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Height (cm)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="178"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-gym-accent transition-all"
                />
              </div>

              {/* Weight */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Weight (kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="74.5"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-gym-accent transition-all"
                />
              </div>

            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Create Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/65 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-gym-accent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error messaging */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-red-400 text-xs leading-normal">
                <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Action button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-xs transition-all duration-200 shadow-lg shadow-lime-500/15 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 rounded-full border-2 border-t-[#080B11] border-slate-400 animate-spin" />
              ) : (
                <>
                  <span>Create Account & Join Gym</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Direct back login linkage */}
          <p className="text-center text-xs text-slate-400 mt-6 font-medium">
            Already registered?{' '}
            <Link to="/login" className="text-gym-accent hover:underline font-bold">
              Sign In to your Account
            </Link>
          </p>
        </div>

        {/* Footer block */}
        <p className="text-center text-[9px] text-slate-500 font-semibold tracking-wider uppercase">
          FitTrack Pro v1.0.0 © 2026. All rights reserved.
        </p>
      </div>

      {/* Right Column: Hero Spash Banner Graphic */}
      <div className="hidden lg:col-span-6 relative bg-slate-950 flex flex-col justify-end p-16 overflow-hidden">
        {/* Background Image overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 mix-blend-luminosity scale-105"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=1200')` }}
        />
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080B11] via-[#080B11]/50 to-transparent" />
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-gym-accent/10 filter blur-3xl" />

        <div className="relative z-10 max-w-lg">
          <span className="px-3 py-1 rounded-full border border-gym-accent/25 bg-gym-accent/5 text-[9px] font-black uppercase text-gym-accent tracking-widest mb-4 inline-block">
            Scientific Athletic Portal
          </span>
          <h3 className="text-3xl xl:text-4xl font-black font-display tracking-tight text-white leading-tight mb-4">
            BEGIN YOUR FITNESS JOURNEY<br />
            <span className="text-gym-accent">WITH AI COACHING.</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            Register your biometric variables, choose your preferred timing slot, and unlock dynamic present/absent schedules alongside your personalized AI assistant Coach **FitBot**!
          </p>

          <div className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t border-slate-800">
            <div>
              <p className="text-xl font-black text-white leading-none mb-1">Instant</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Portal Access</p>
            </div>
            <div>
              <p className="text-xl font-black text-white leading-none mb-1">Personalized</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI Coach</p>
            </div>
            <div>
              <p className="text-xl font-black text-white leading-none mb-1">Slot-based</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Attendance</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
