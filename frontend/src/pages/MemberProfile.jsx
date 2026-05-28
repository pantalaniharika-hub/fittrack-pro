import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Calendar, 
  Dumbbell, 
  Activity, 
  Sparkles, 
  Phone, 
  Heart, 
  Mail, 
  ChevronLeft,
  Apple,
  Info,
  Edit2
} from 'lucide-react';

export default function MemberProfile() {
  const { id } = useParams();
  const { authFetch } = useAuth();
  
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // AI Suggestions State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPlan, setAiPlan] = useState(null);
  const [aiError, setAiError] = useState('');

  // Edit Member Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    gender: 'male',
    joiningDate: '',
    expiryDate: '',
    membershipPlanId: '',
    trainerId: '',
    height: '',
    weight: '',
    fitnessGoals: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
    status: 'active'
  });
  const [editError, setEditError] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);

  const fetchMemberDetails = async () => {
    try {
      const res = await authFetch(`/members/${id}`);
      const data = await res.json();
      if (data.success) {
        setMember(data.data);
        
        // Populate edit form states
        let emergency = { name: '', phone: '', relation: '' };
        try {
          if (data.data.emergencyContact) {
            emergency = typeof data.data.emergencyContact === 'string'
              ? JSON.parse(data.data.emergencyContact)
              : data.data.emergencyContact;
          }
        } catch (e) {
          console.error(e);
        }

        setEditForm({
          fullName: data.data.fullName || '',
          email: data.data.email || '',
          phone: data.data.phone || '',
          address: data.data.address || '',
          gender: data.data.gender || 'male',
          joiningDate: data.data.joiningDate || '',
          expiryDate: data.data.expiryDate || '',
          membershipPlanId: data.data.membershipPlanId || '',
          trainerId: data.data.trainerId || '',
          height: data.data.height || '',
          weight: data.data.weight || '',
          fitnessGoals: data.data.fitnessGoals || '',
          emergencyContactName: emergency.name || '',
          emergencyContactPhone: emergency.phone || '',
          emergencyContactRelation: emergency.relation || '',
          status: data.data.status || 'active'
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlansAndTrainers = async () => {
    try {
      const planRes = await authFetch('/plans');
      const planData = await planRes.json();
      if (planData.success) setPlans(planData.data);

      const trRes = await authFetch('/trainers');
      const trData = await trRes.json();
      if (trData.success) setTrainers(trData.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchMemberDetails();
    fetchPlansAndTrainers();
  }, [id]);

  const handleGenerateAIPlan = async () => {
    setAiLoading(true);
    setAiError('');
    setAiPlan(null);

    try {
      const res = await authFetch(`/ai/workout/${id}`);
      const result = await res.json();
      if (result.success) {
        setAiPlan(result.data);
      } else {
        setAiError(result.message || 'AI Engine failed to compute biometrics.');
      }
    } catch (err) {
      setAiError('Failed to communicate with AI Service.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditSubmitting(true);

    const payload = {
      ...editForm,
      height: parseFloat(editForm.height) || null,
      weight: parseFloat(editForm.weight) || null,
      emergencyContact: {
        name: editForm.emergencyContactName,
        phone: editForm.emergencyContactPhone,
        relation: editForm.emergencyContactRelation
      }
    };

    try {
      const res = await authFetch(`/members/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        setShowEditModal(false);
        fetchMemberDetails(); // Reload and refresh profile
      } else {
        setEditError(data.message || 'Failed to update member profile.');
      }
    } catch (err) {
      setEditError('Server connection error.');
    } finally {
      setEditSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 rounded-full border-2 border-t-gym-accent border-slate-800 animate-spin" />
      </div>
    );
  }

  if (!member) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-slate-400 text-sm font-semibold">Member not found.</p>
        <Link to="/members" className="text-gym-accent text-xs font-bold hover:underline">
          Return to directory
        </Link>
      </div>
    );
  }

  // Parse emergency contact if stored as JSON
  let emergency = { name: 'N/A', phone: 'N/A', relation: 'N/A' };
  try {
    if (member.emergencyContact) {
      emergency = typeof member.emergencyContact === 'string' 
        ? JSON.parse(member.emergencyContact) 
        : member.emergencyContact;
    }
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Back button & Action edits */}
      <div className="flex items-center justify-between">
        <Link 
          to="/members" 
          className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Member Directory</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-2 py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Profile details</span>
          </button>
          <span className="text-[10px] font-mono text-slate-500">ID: {member.id}</span>
        </div>
      </div>

      {/* Main Profile overview grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left pane: Profile Overview card (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card */}
          <div className="glass-panel p-6 rounded-2xl glow-green text-center">
            <img 
              src={member.photoUrl} 
              alt={member.fullName} 
              className="w-28 h-28 rounded-full object-cover border-4 border-slate-800 mx-auto shadow-xl"
            />
            <h3 className="text-xl font-black font-display text-white mt-4 leading-none mb-1">
              {member.fullName}
            </h3>
            <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase border ${
              member.status === 'active' 
                ? 'bg-lime-500/10 text-lime-400 border-lime-500/20' 
                : member.status === 'expired' 
                ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                : 'bg-orange-500/10 text-orange-400 border-orange-500/20'
            } inline-block mt-1`}>
              {member.status}
            </span>

            {/* Micro Details */}
            <div className="mt-6 space-y-3.5 text-left text-xs border-t border-slate-800/80 pt-6">
              <div className="flex items-center gap-2.5 text-slate-350">
                <Mail className="w-4 h-4 text-gym-accent flex-shrink-0" />
                <span className="truncate">{member.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-350">
                <Phone className="w-4 h-4 text-gym-accent flex-shrink-0" />
                <span>{member.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-350">
                <Calendar className="w-4 h-4 text-gym-accent flex-shrink-0" />
                <span>Joined: {new Date(member.joiningDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-350">
                <Calendar className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <span>Expires: {new Date(member.expiryDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* Assigned membership & trainer */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Facility Subscriptions</h4>
            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-slate-800 bg-[#121A2C]/20 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Membership Plan</p>
                  <p className="text-xs font-extrabold text-white mt-0.5">{member.plan ? member.plan.name : 'Standard'}</p>
                </div>
                <span className="text-xs font-bold text-gym-accent">₹{member.plan ? member.plan.price : 1500}</span>
              </div>

              <div className="p-3 rounded-xl border border-slate-800 bg-[#121A2C]/20 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Assigned Trainer</p>
                  <p className="text-xs font-extrabold text-white mt-0.5">{member.trainer ? member.trainer.name : 'None (Self)'}</p>
                </div>
                {member.trainer && <span className="text-[10px] font-bold text-cyan-400 uppercase">{member.trainer.specialty}</span>}
              </div>
            </div>
          </div>

          {/* Emergency contacts card */}
          <div className="glass-panel p-6 rounded-2xl space-y-3.5">
            <div className="flex items-center gap-2 text-red-500 border-b border-slate-800 pb-3">
              <Heart className="w-4.5 h-4.5 fill-current" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Emergency Contacts</h4>
            </div>
            <div className="space-y-3.5 text-xs text-slate-350">
              <div className="flex justify-between">
                <span className="text-slate-500">Contact Name:</span>
                <span className="font-semibold text-white">{emergency.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Relationship:</span>
                <span className="font-semibold text-white capitalize">{emergency.relation || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone Number:</span>
                <span className="font-semibold text-gym-accent font-mono">{emergency.phone || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right pane: Biometrics & AI generators (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Biometrics Display */}
          <div className="glass-panel p-6 rounded-2xl">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-4">Biometric Statistics</h4>
            {(!member.height || !member.weight) ? (
              <div className="p-4 rounded-xl border border-dashed border-slate-800 text-center text-xs text-slate-500">
                Height and weight measurements missing. Please update member details to view biometrics.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-6 text-center">
                {/* Height */}
                <div className="p-4 rounded-2xl border border-slate-800 bg-[#121A2C]/20">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Height</span>
                  <p className="text-2xl font-black font-display text-white mt-1">{member.height} <span className="text-xs font-normal text-slate-400">cm</span></p>
                </div>

                {/* Weight */}
                <div className="p-4 rounded-2xl border border-slate-800 bg-[#121A2C]/20">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Weight</span>
                  <p className="text-2xl font-black font-display text-white mt-1">{member.weight} <span className="text-xs font-normal text-slate-400">kg</span></p>
                </div>

                {/* BMI */}
                <div className="p-4 rounded-2xl border border-slate-800 bg-[#121A2C]/20 relative overflow-hidden">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">BMI</span>
                  <p className="text-2xl font-black font-display text-gym-accent mt-1">{member.bmi || 'N/A'}</p>
                  {member.bmi && (
                    <span className="text-[9px] font-bold uppercase text-slate-400 mt-1 block">
                      {member.bmi < 18.5 ? 'Underweight' : member.bmi < 24.9 ? 'Normal Weight' : member.bmi < 29.9 ? 'Overweight' : 'Obese'}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* AI Generator module console */}
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-gym-accent" />
                  <span>FitTrack AI Trainer Recommendations</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">Generate scientific target workout plans and macro diet plans instantly.</p>
              </div>

              <button
                onClick={handleGenerateAIPlan}
                disabled={aiLoading}
                className="py-2 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover disabled:bg-slate-800 text-[#080B11] font-black text-xs transition shadow-md shadow-lime-500/10 flex items-center justify-center gap-2"
              >
                {aiLoading ? (
                  <div className="w-4 h-4 border-2 border-t-[#080B11] border-slate-400 rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 fill-current" />
                    <span>Generate AI Plan</span>
                  </>
                )}
              </button>
            </div>

            {/* Error alerts */}
            {aiError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2">
                <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {/* Plan Display Panel */}
            {aiPlan ? (
              <div className="space-y-6 animate-fade-in text-slate-100">
                {/* 1. Micro statistics / caloric requirements */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-xl border border-slate-800 bg-slate-950/20">
                  <div className="text-center md:text-left">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Daily Calorie Target</p>
                    <p className="text-xl font-black text-gym-accent mt-0.5">{aiPlan.nutrition.dailyCalories} kcal</p>
                  </div>
                  <div className="text-center md:text-left border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Target Protein</p>
                    <p className="text-base font-bold text-white mt-0.5">{aiPlan.nutrition.proteinG}g</p>
                  </div>
                  <div className="text-center md:text-left border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Target Carbs</p>
                    <p className="text-base font-bold text-white mt-0.5">{aiPlan.nutrition.carbsG}g</p>
                  </div>
                  <div className="text-center md:text-left border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Target Fats</p>
                    <p className="text-base font-bold text-white mt-0.5">{aiPlan.nutrition.fatsG}g</p>
                  </div>
                </div>

                {/* 2. Structured Workout splits */}
                <div className="space-y-3.5">
                  <h5 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4 text-gym-accent" />
                    <span>Workout Split: {aiPlan.workout.splitName}</span>
                  </h5>
                  <div className="space-y-3">
                    {aiPlan.workout.schedule.map((dayPlan, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-slate-850 bg-[#121A2C]/10 space-y-2">
                        <p className="text-xs font-bold text-white leading-none mb-2 border-l-2 border-gym-accent pl-2.5">{dayPlan.day}</p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="text-slate-500 font-bold border-b border-slate-800/40">
                                <th className="pb-1.5">Exercise</th>
                                <th className="pb-1.5">Sets</th>
                                <th className="pb-1.5">Reps</th>
                                <th className="pb-1.5 text-right">Intensity</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/10">
                              {dayPlan.exercises.map((ex, exIdx) => (
                                <tr key={exIdx} className="text-slate-355">
                                  <td className="py-2 font-medium">{ex.name}</td>
                                  <td className="py-2 font-mono">{ex.sets}</td>
                                  <td className="py-2 font-mono">{ex.reps}</td>
                                  <td className="py-2 text-right font-semibold text-gym-accent">{ex.intensity}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Meal breakdown diet split */}
                <div className="space-y-3.5 border-t border-slate-855 pt-5">
                  <h5 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                    <Apple className="w-4 h-4 text-gym-accent" />
                    <span>Nutrition & Meal Plans</span>
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 text-xs">
                      <p className="font-bold text-gym-accent">Breakfast</p>
                      <p className="text-slate-350 mt-1 leading-snug">{aiPlan.diet.breakfast}</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 text-xs">
                      <p className="font-bold text-gym-accent">Lunch</p>
                      <p className="text-slate-350 mt-1 leading-snug">{aiPlan.diet.lunch}</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 text-xs">
                      <p className="font-bold text-gym-accent">Evening Snack</p>
                      <p className="text-slate-355 mt-1 leading-snug">{aiPlan.diet.snack}</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 text-xs">
                      <p className="font-bold text-gym-accent">Dinner</p>
                      <p className="text-slate-350 mt-1 leading-snug">{aiPlan.diet.dinner}</p>
                    </div>
                  </div>
                </div>

                {/* 4. Lifestyle Tip Banner */}
                <div className="p-4 rounded-xl border border-gym-accent/10 bg-gym-accent/5 text-[11px] text-slate-300 font-medium leading-relaxed">
                  <p className="font-bold text-gym-accent uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" />
                    <span>AI Coaching Notes</span>
                  </p>
                  {aiPlan.smartTip}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center text-slate-500 border border-dashed border-slate-855 rounded-xl bg-slate-950/5">
                <Sparkles className="w-8 h-8 text-slate-700 stroke-[1.5] mb-2 animate-pulse-slow" />
                <p className="text-xs">No AI program computed for this profile.</p>
                <p className="text-[10px] text-slate-600 mt-1">Click "Generate AI Plan" above to analyze biometric metrics offline.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Form Modal overlay */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl glass-panel shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto animate-fade-in text-slate-100">
            <h3 className="text-xl font-black font-display text-white mb-1 font-sans">Modify Member Profile</h3>
            <p className="text-xs text-slate-400 mb-6">Modify demographics, physiological biometrics, or assigned plans.</p>

            {editError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-6">
              {/* Row 1: Demographics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={editForm.phone}
                    onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 2: Status & Address */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Membership Status *</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  >
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                    <option value="frozen">Frozen / Suspended</option>
                  </select>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Home Address</label>
                  <input
                    type="text"
                    value={editForm.address}
                    onChange={(e) => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 3: Biometrics Height Weight Goal */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-slate-800/60 bg-slate-955/20">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gym-accent uppercase tracking-wide">Height (cm)</label>
                  <input
                    type="number"
                    value={editForm.height}
                    onChange={(e) => setEditForm(prev => ({ ...prev, height: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gym-accent uppercase tracking-wide">Weight (kg)</label>
                  <input
                    type="number"
                    value={editForm.weight}
                    onChange={(e) => setEditForm(prev => ({ ...prev, weight: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gym-accent uppercase tracking-wide">Fitness Goals</label>
                  <input
                    type="text"
                    value={editForm.fitnessGoals}
                    onChange={(e) => setEditForm(prev => ({ ...prev, fitnessGoals: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 4: Plan & Dates selection */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Membership Plan *</label>
                  <select
                    value={editForm.membershipPlanId}
                    onChange={(e) => setEditForm(prev => ({ ...prev, membershipPlanId: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  >
                    {plans.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Assigned Trainer</label>
                  <select
                    value={editForm.trainerId}
                    onChange={(e) => setEditForm(prev => ({ ...prev, trainerId: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  >
                    <option value="">No Trainer (Self Workout)</option>
                    {trainers.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.specialty})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Joining Date *</label>
                  <input
                    type="date"
                    required
                    value={editForm.joiningDate}
                    onChange={(e) => setEditForm(prev => ({ ...prev, joiningDate: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={editForm.expiryDate}
                    onChange={(e) => setEditForm(prev => ({ ...prev, expiryDate: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 5: Emergency Contacts */}
              <div className="space-y-2 border-t border-slate-800 pt-4">
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wide font-sans">Emergency Contact Details</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">Contact Name</label>
                    <input
                      type="text"
                      value={editForm.emergencyContactName}
                      onChange={(e) => setEditForm(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                      className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">Relation</label>
                    <input
                      type="text"
                      value={editForm.emergencyContactRelation}
                      onChange={(e) => setEditForm(prev => ({ ...prev, emergencyContactRelation: e.target.value }))}
                      className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">Phone Number</label>
                    <input
                      type="text"
                      value={editForm.emergencyContactPhone}
                      onChange={(e) => setEditForm(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                      className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 font-bold text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="py-2.5 px-5 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-xs transition flex items-center gap-1.5"
                >
                  {editSubmitting ? 'Saving changes...' : 'Save Profile details'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
