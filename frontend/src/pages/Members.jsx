import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Trash2, Edit3, UserCheck, HelpCircle, Eye } from 'lucide-react';

export default function Members() {
  const { authFetch } = useAuth();
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Add Member Modal State
  const [showModal, setShowModal] = useState(false);
  const [newMember, setNewMember] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    gender: 'male',
    joiningDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    membershipPlanId: '',
    trainerId: '',
    height: '',
    weight: '',
    fitnessGoals: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: ''
  });

  const [formError, setFormError] = useState('');

  // Fetch directory list, plans, and trainers
  const fetchData = async () => {
    try {
      const memRes = await authFetch(`/members?search=${search}&status=${statusFilter}`);
      const memData = await memRes.json();
      if (memData.success) setMembers(memData.data);

      const planRes = await authFetch('/plans');
      const planData = await planRes.json();
      if (planData.success) {
        setPlans(planData.data);
        // Default select first plan in registration form
        if (planData.data.length > 0) {
          setNewMember(prev => ({ ...prev, membershipPlanId: planData.data[0].id }));
        }
      }

      const trRes = await authFetch('/trainers');
      const trData = await trRes.json();
      if (trData.success) setTrainers(trData.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete member: ${name}?`)) return;

    try {
      const res = await authFetch(`/members/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        setMembers(prev => prev.filter(m => m.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Auto-extend expiry date in form based on chosen plan duration
  const handlePlanChange = (planId) => {
    const selectedPlan = plans.find(p => p.id === planId);
    if (!selectedPlan) return;

    const joinDate = new Date(newMember.joiningDate);
    let durationMonths = 1;
    if (selectedPlan.duration === 'quarterly') durationMonths = 3;
    if (selectedPlan.duration === 'half-yearly') durationMonths = 6;
    if (selectedPlan.duration === 'annual') durationMonths = 12;

    const expDate = new Date(joinDate.setMonth(joinDate.getMonth() + durationMonths));
    
    setNewMember(prev => ({
      ...prev,
      membershipPlanId: planId,
      expiryDate: expDate.toISOString().split('T')[0]
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setFormError('');

    const payload = {
      ...newMember,
      height: parseFloat(newMember.height) || null,
      weight: parseFloat(newMember.weight) || null,
      emergencyContact: {
        name: newMember.emergencyContactName,
        phone: newMember.emergencyContactPhone,
        relation: newMember.emergencyContactRelation
      }
    };

    try {
      const res = await authFetch('/members', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        setShowModal(false);
        fetchData(); // Reload directory
        // Reset form
        setNewMember({
          fullName: '',
          email: '',
          phone: '',
          address: '',
          gender: 'male',
          joiningDate: new Date().toISOString().split('T')[0],
          expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
          membershipPlanId: plans[0]?.id || '',
          trainerId: '',
          height: '',
          weight: '',
          fitnessGoals: '',
          emergencyContactName: '',
          emergencyContactPhone: '',
          emergencyContactRelation: ''
        });
      } else {
        setFormError(data.message || 'Registration failed.');
      }
    } catch (err) {
      setFormError('Server connection error.');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black font-display text-white">Member Directory</h2>
          <p className="text-sm text-slate-400">View biometrics, payment histories, and edit records.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-sm transition-all shadow-md shadow-lime-500/10"
        >
          <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
          <span>Add Gym Member</span>
        </button>
      </div>

      {/* Directory filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute inset-y-0 left-3 flex items-center w-4 h-4 my-auto text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, phone, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-300 focus:outline-none focus:border-gym-accent"
          />
        </div>

        {/* Status drop down */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-44 px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-300 focus:outline-none focus:border-gym-accent"
        >
          <option value="">All Membership Statuses</option>
          <option value="active">Active Members</option>
          <option value="expired">Expired Members</option>
          <option value="frozen">Frozen Members</option>
        </select>
      </div>

      {/* Member Lists Grid */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-8 h-8 rounded-full border-2 border-t-gym-accent border-slate-800 animate-spin" />
          </div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <UserCheck className="w-10 h-10 text-slate-600 mb-2" />
            <p className="text-sm font-semibold text-slate-400">No members found matching filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider bg-slate-50/50 dark:bg-slate-950/20">
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Assigned Plan</th>
                  <th className="px-6 py-4">Expires On</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-900/20 transition-all">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img 
                        src={member.photoUrl} 
                        alt={member.fullName} 
                        className="w-10 h-10 rounded-full object-cover border border-slate-800 flex-shrink-0"
                      />
                      <span className="font-semibold text-white">{member.fullName}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono text-xs">{member.email}</td>
                    <td className="px-6 py-4 text-slate-300 font-mono text-xs">{member.phone}</td>
                    <td className="px-6 py-4 text-slate-300 text-xs font-medium">
                      {member.plan ? member.plan.name : 'Custom Plan'}
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono text-xs">
                      {new Date(member.expiryDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase border ${
                        member.status === 'active' 
                          ? 'bg-lime-500/10 text-lime-400 border-lime-500/20' 
                          : member.status === 'expired' 
                          ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                          : 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/members/${member.id}`}
                          className="p-1.5 rounded-lg border border-slate-800 bg-[#121A2C]/20 hover:border-gym-accent hover:text-gym-accent transition text-slate-400"
                          title="View Profile Details & AI Plan"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(member.id, member.fullName)}
                          className="p-1.5 rounded-lg border border-slate-800 bg-[#121A2C]/20 hover:border-red-500/30 hover:text-red-400 transition text-slate-400"
                          title="Delete Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registration popup Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl glass-panel shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto animate-fade-in text-slate-100">
            <h3 className="text-xl font-black font-display text-white mb-1">Add Gym Member</h3>
            <p className="text-xs text-slate-400 mb-6">Complete enrollment form to register member in SQLite database.</p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-6">
              {/* Row 1: Demographics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newMember.fullName}
                    onChange={(e) => setNewMember(prev => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Kabir Sharma"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newMember.email}
                    onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="kabir@gmail.com"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={newMember.phone}
                    onChange={(e) => setNewMember(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98888 11111"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 2: Gender, Address */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Gender *</label>
                  <select
                    value={newMember.gender}
                    onChange={(e) => setNewMember(prev => ({ ...prev, gender: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Home Address</label>
                  <input
                    type="text"
                    value={newMember.address}
                    onChange={(e) => setNewMember(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="GK-1, New Delhi"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 3: Biometrics Height Weight Goal */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-slate-800/60 bg-slate-950/20">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gym-accent uppercase tracking-wide">Height (cm)</label>
                  <input
                    type="number"
                    value={newMember.height}
                    onChange={(e) => setNewMember(prev => ({ ...prev, height: e.target.value }))}
                    placeholder="180"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gym-accent uppercase tracking-wide">Weight (kg)</label>
                  <input
                    type="number"
                    value={newMember.weight}
                    onChange={(e) => setNewMember(prev => ({ ...prev, weight: e.target.value }))}
                    placeholder="80"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gym-accent uppercase tracking-wide">Fitness Goals</label>
                  <input
                    type="text"
                    value={newMember.fitnessGoals}
                    onChange={(e) => setNewMember(prev => ({ ...prev, fitnessGoals: e.target.value }))}
                    placeholder="Lean Bulk & Stamina"
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 4: Plan & Dates selection */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Membership Plan *</label>
                  <select
                    value={newMember.membershipPlanId}
                    onChange={(e) => handlePlanChange(e.target.value)}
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
                    value={newMember.trainerId}
                    onChange={(e) => setNewMember(prev => ({ ...prev, trainerId: e.target.value }))}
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
                    value={newMember.joiningDate}
                    onChange={(e) => setNewMember(prev => ({ ...prev, joiningDate: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={newMember.expiryDate}
                    onChange={(e) => setNewMember(prev => ({ ...prev, expiryDate: e.target.value }))}
                    className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                  />
                </div>
              </div>

              {/* Row 5: Emergency Contacts */}
              <div className="space-y-2 border-t border-slate-800 pt-4">
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wide">Emergency Contact Information</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">Contact Name</label>
                    <input
                      type="text"
                      value={newMember.emergencyContactName}
                      onChange={(e) => setNewMember(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                      placeholder="Guardian / Friend Name"
                      className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">Relation</label>
                    <input
                      type="text"
                      value={newMember.emergencyContactRelation}
                      onChange={(e) => setNewMember(prev => ({ ...prev, emergencyContactRelation: e.target.value }))}
                      placeholder="Father / Spouse"
                      className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">Phone Number</label>
                    <input
                      type="text"
                      value={newMember.emergencyContactPhone}
                      onChange={(e) => setNewMember(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                      placeholder="+91 98888 22222"
                      className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 font-bold text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-xs transition"
                >
                  Register Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
