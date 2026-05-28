import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Plus, Trash2, Mail, Phone, Clock, DollarSign } from 'lucide-react';

export default function Trainers() {
  const { authFetch } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Trainer Modal State
  const [showModal, setShowModal] = useState(false);
  const [newTrainer, setNewTrainer] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    specialty: '',
    salary: '',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    hours: '06:00 AM - 02:00 PM'
  });

  const [formError, setFormError] = useState('');

  const fetchTrainers = async () => {
    try {
      const res = await authFetch('/trainers');
      const data = await res.json();
      if (data.success) {
        setTrainers(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete trainer: ${name}?`)) return;

    try {
      const res = await authFetch(`/trainers/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        setTrainers(prev => prev.filter(t => t.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterTrainer = async (e) => {
    e.preventDefault();
    setFormError('');

    const payload = {
      ...newTrainer,
      salary: parseFloat(newTrainer.salary) || 0,
      schedule: {
        days: newTrainer.days,
        hours: newTrainer.hours
      }
    };

    try {
      const res = await authFetch('/trainers', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        setShowModal(false);
        fetchTrainers(); // Reload roster
        // Reset form
        setNewTrainer({
          name: '',
          email: '',
          phone: '',
          password: '',
          specialty: '',
          salary: '',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          hours: '06:00 AM - 02:00 PM'
        });
      } else {
        setFormError(data.message || 'Failed to register trainer.');
      }
    } catch (err) {
      setFormError('Server connection failure.');
    }
  };

  const handleDayToggle = (day) => {
    setNewTrainer(prev => {
      const days = prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day];
      return { ...prev, days };
    });
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black font-display text-white">Trainers & Instructors</h2>
          <p className="text-sm text-slate-400">Manage floor coaches, specialized physical schedules, and payroll metrics.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-sm transition-all shadow-md shadow-lime-500/10"
        >
          <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
          <span>Register Trainer</span>
        </button>
      </div>

      {/* Trainers grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 rounded-full border-2 border-t-gym-accent border-slate-800 animate-spin" />
        </div>
      ) : trainers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center glass-panel rounded-2xl">
          <ShieldCheck className="w-10 h-10 text-slate-700 mb-2" />
          <p className="text-sm font-semibold text-slate-400">No trainers registered on the system.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {trainers.map((t) => {
            let sched = { days: [], hours: 'N/A' };
            try {
              if (t.schedule) {
                sched = typeof t.schedule === 'string' ? JSON.parse(t.schedule) : t.schedule;
              }
            } catch (e) {
              console.error(e);
            }

            return (
              <div key={t.id} className="glass-panel p-6 rounded-2xl glow-green flex flex-col justify-between h-80 relative group">
                {/* Delete button absolute */}
                <button
                  onClick={() => handleDelete(t.id, t.name)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg border border-slate-850 bg-[#121A2C]/10 text-slate-500 hover:text-red-400 hover:border-red-500/20 opacity-0 group-hover:opacity-100 transition"
                  title="Remove Instructor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {/* Trainer info */}
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-black flex items-center justify-center text-base uppercase">
                      {t.name[0]}
                    </div>
                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{t.name}</h4>
                      <span className="text-[10px] font-bold text-gym-accent uppercase tracking-wider mt-0.5 inline-block">{t.specialty}</span>
                    </div>
                  </div>

                  {/* Demographics details */}
                  <div className="mt-6 space-y-2.5 text-xs text-slate-450 border-t border-slate-850 pt-5">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      <span className="truncate">{t.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span>{t.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span className="truncate">{sched.hours} ({sched.days?.slice(0, 3).join(', ')}...)</span>
                    </div>
                  </div>
                </div>

                {/* Payroll salary indicator */}
                <div className="mt-5 pt-4 border-t border-slate-850 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Coaching Payroll</span>
                    <p className="text-sm font-bold text-white leading-none mt-1">₹{t.salary.toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${t.status === 'active' ? 'bg-lime-500/10 text-lime-400 border border-lime-500/25' : 'bg-rose-500/10 text-rose-400'}`}>
                    {t.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Trainer Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl glass-panel shadow-2xl p-6 relative animate-fade-in text-slate-100">
            <h3 className="text-lg font-black font-display text-white mb-1">Register Gym Trainer</h3>
            <p className="text-xs text-slate-400 mb-6">Complete shift timetables and credentials to add coach profiles.</p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleRegisterTrainer} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Trainer Name *</label>
                  <input
                    type="text"
                    required
                    value={newTrainer.name}
                    onChange={(e) => setNewTrainer(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Alex Rivas"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Specialty / Category *</label>
                  <input
                    type="text"
                    required
                    value={newTrainer.specialty}
                    onChange={(e) => setNewTrainer(prev => ({ ...prev, specialty: e.target.value }))}
                    placeholder="Powerlifting & HIIT"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newTrainer.email}
                    onChange={(e) => setNewTrainer(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="alex@fittrackpro.com"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={newTrainer.phone}
                    onChange={(e) => setNewTrainer(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Password *</label>
                  <input
                    type="password"
                    required
                    value={newTrainer.password}
                    onChange={(e) => setNewTrainer(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Monthly Payroll (INR) *</label>
                  <input
                    type="number"
                    required
                    value={newTrainer.salary}
                    onChange={(e) => setNewTrainer(prev => ({ ...prev, salary: e.target.value }))}
                    placeholder="35000"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Work Hours Shift *</label>
                  <input
                    type="text"
                    required
                    value={newTrainer.hours}
                    onChange={(e) => setNewTrainer(prev => ({ ...prev, hours: e.target.value }))}
                    placeholder="06:00 AM - 02:00 PM"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Coaching Workdays</label>
                <div className="flex flex-wrap gap-1.5">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleDayToggle(d)}
                      className={`py-1.5 px-3 rounded-lg border text-[10px] font-bold transition ${
                        newTrainer.days.includes(d)
                          ? 'bg-gym-accent text-[#080B11] border-gym-accent'
                          : 'border-slate-800 bg-[#121A2C]/30 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {d.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="py-2 px-4 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 font-bold text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-xs transition"
                >
                  Register Instructor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
