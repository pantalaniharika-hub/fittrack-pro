import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Users, Dumbbell, Apple, Activity, Info, Printer } from 'lucide-react';

export default function WorkoutAI() {
  const { authFetch } = useAuth();
  const [members, setMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPlan, setAiPlan] = useState(null);
  const [aiError, setAiError] = useState('');

  const fetchMembers = async () => {
    try {
      const res = await authFetch('/members');
      const data = await res.json();
      if (data.success) {
        setMembers(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleMemberSelect = async (memberId) => {
    setSelectedMemberId(memberId);
    setAiPlan(null);
    setAiError('');
    
    if (!memberId) {
      setSelectedMember(null);
      return;
    }

    const member = members.find(m => m.id === memberId);
    setSelectedMember(member);
  };

  const handleGeneratePlan = async () => {
    if (!selectedMemberId) return;
    
    setAiLoading(true);
    setAiError('');
    setAiPlan(null);

    try {
      const res = await authFetch(`/ai/workout/${selectedMemberId}`);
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans text-slate-100 print:bg-white print:text-black">
      {/* Header */}
      <div className="flex items-center justify-between no-print">
        <div>
          <h2 className="text-2xl font-black font-display text-white">AI Workout & Diet Generator</h2>
          <p className="text-sm text-slate-400">Formulate target routines based on calculated BMI metrics and fitness goals.</p>
        </div>

        {aiPlan && (
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 py-2 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-xs transition shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Print AI Chart</span>
          </button>
        )}
      </div>

      {/* Select Member console (No Print) */}
      <div className="glass-panel p-6 rounded-2xl glow-green space-y-4 no-print">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Users className="w-5 h-5 text-gym-accent" />
          <h3 className="font-bold text-sm text-white">Select Member Profile</h3>
        </div>

        <div className="flex flex-col sm:flex-row items-end gap-4">
          <div className="flex-1 space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Select Member</label>
            <select
              value={selectedMemberId}
              onChange={(e) => handleMemberSelect(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
            >
              <option value="">-- Choose Member --</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.fullName} ({m.fitnessGoals || 'General Strength'})</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGeneratePlan}
            disabled={aiLoading || !selectedMemberId}
            className="py-3 px-5 rounded-xl bg-gym-accent hover:bg-gym-accentHover disabled:bg-slate-800 text-[#080B11] font-black text-xs transition uppercase tracking-wider shadow-md shadow-lime-500/10 flex items-center justify-center gap-2"
          >
            {aiLoading ? (
              <div className="w-4 h-4 border-2 border-t-[#080B11] border-slate-400 rounded-full animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-current" />
                <span>Compute Scientific Routine</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error alert */}
      {aiError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5 no-print">
          <Info className="w-4.5 h-4.5 mt-0.5 flex-shrink-0" />
          <span>{aiError}</span>
        </div>
      )}

      {/* Plan Render Panel */}
      {aiPlan ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 print:block print:space-y-6">
          {/* Left panel: Biometrics (4 cols) */}
          <div className="lg:col-span-4 space-y-6 print:block print:w-full print:mb-6">
            <div className="glass-panel p-6 rounded-2xl space-y-4 print:border-none print:shadow-none">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider border-b border-slate-800 pb-2.5">Biometric Metrics</h4>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Gender:</span>
                  <span className="font-semibold text-white uppercase">{selectedMember?.gender}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Height:</span>
                  <span className="font-semibold text-white font-mono">{aiPlan.biometrics.heightCm} cm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Weight:</span>
                  <span className="font-semibold text-white font-mono">{aiPlan.biometrics.weightKg} kg</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-3">
                  <span className="text-slate-500 font-bold">Body Mass Index:</span>
                  <span className="font-bold text-gym-accent font-mono">{aiPlan.biometrics.bmi}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">BMI Category:</span>
                  <span className="font-bold text-cyan-400 uppercase">{aiPlan.biometrics.bmiCategory}</span>
                </div>
              </div>
            </div>

            {/* Daily target nutrition */}
            <div className="glass-panel p-6 rounded-2xl space-y-3.5 print:border-none">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider border-b border-slate-800 pb-2.5">Macro Targets</h4>
              <div className="space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Daily Calories:</span>
                  <span className="font-bold text-gym-accent font-mono">{aiPlan.nutrition.dailyCalories} kcal</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Target Protein:</span>
                  <span className="font-semibold text-white font-mono">{aiPlan.nutrition.proteinG}g</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Target Carbs:</span>
                  <span className="font-semibold text-white font-mono">{aiPlan.nutrition.carbsG}g</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Target Fats:</span>
                  <span className="font-semibold text-white font-mono">{aiPlan.nutrition.fatsG}g</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Routine schedule and diet items (8 cols) */}
          <div className="lg:col-span-8 space-y-6 print:w-full print:block">
            {/* Workout schedules */}
            <div className="glass-panel p-6 rounded-2xl space-y-4 print:border-none">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
                <Dumbbell className="w-4.5 h-4.5 text-gym-accent" />
                <span>Workout Split: {aiPlan.workout.splitName}</span>
              </h4>

              <div className="space-y-4">
                {aiPlan.workout.schedule.map((dayPlan, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-850 bg-[#121A2C]/15 space-y-2.5">
                    <p className="text-xs font-bold text-white border-l-2 border-gym-accent pl-2.5">{dayPlan.day}</p>
                    <table className="w-full text-left text-xs border-collapse">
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
                          <tr key={exIdx} className="text-slate-350">
                            <td className="py-1.5 font-medium">{ex.name}</td>
                            <td className="py-1.5 font-mono">{ex.sets}</td>
                            <td className="py-1.5 font-mono">{ex.reps}</td>
                            <td className="py-1.5 text-right font-semibold text-gym-accent">{ex.intensity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>

            {/* Diet schedules */}
            <div className="glass-panel p-6 rounded-2xl space-y-4 print:border-none">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
                <Apple className="w-4.5 h-4.5 text-gym-accent" />
                <span>Diet Plan: Macro Specific Meals</span>
              </h4>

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
                  <p className="text-slate-350 mt-1 leading-snug">{aiPlan.diet.snack}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 text-xs">
                  <p className="font-bold text-gym-accent">Dinner</p>
                  <p className="text-slate-350 mt-1 leading-snug">{aiPlan.diet.dinner}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center glass-panel rounded-2xl bg-[#121A2C]/5 no-print">
          <Sparkles className="w-12 h-12 text-slate-700 animate-pulse-slow mb-3" />
          <p className="text-sm font-semibold text-slate-400">Workout AI Console Idle.</p>
          <p className="text-xs text-slate-500 mt-1">Please select an enrolled gym member above to calculate scientific biometric splits!</p>
        </div>
      )}
    </div>
  );
}
