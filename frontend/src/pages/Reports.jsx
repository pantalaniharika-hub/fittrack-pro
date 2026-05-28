import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Clock, Info, ShieldAlert, Sparkles, AlertTriangle, FileSpreadsheet } from 'lucide-react';

export default function Reports() {
  const { authFetch } = useAuth();
  const [logs, setLogs] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReportsData = async () => {
    try {
      // 1. Fetch system audit logs
      const logsRes = await authFetch('/reports/audit-logs');
      const logsData = await logsRes.json();
      if (logsData.success) setLogs(logsData.data);

      // 2. Fetch AI attendance insights
      const insightsRes = await authFetch('/ai/attendance-insights');
      const insightsData = await insightsRes.json();
      if (insightsData.success) setInsights(insightsData.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 rounded-full border-2 border-t-gym-accent border-slate-800 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black font-display text-white">Reports & Security Center</h2>
          <p className="text-sm text-slate-400">View diagnostic gym occupancy forecasts and administrative transaction ledgers.</p>
        </div>
      </div>

      {/* AI Attendance forecaster insights */}
      {insights && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main insights details (7 cols) */}
          <div className="lg:col-span-7 glass-panel p-6 rounded-2xl glow-green space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-5 h-5 text-gym-accent" />
              <h3 className="font-bold text-sm text-white">AI Gym Traffic & Occupancy Forecast</h3>
            </div>

            <p className="text-xs text-slate-350 leading-relaxed font-medium">
              {insights.summary}
            </p>

            <div className="grid grid-cols-3 gap-4 pt-4 text-center">
              <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20">
                <span className="text-[9px] font-bold text-slate-500 uppercase">Estimated Peak Hour</span>
                <p className="text-lg font-black text-white mt-1">{insights.peakHour}</p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20">
                <span className="text-[9px] font-bold text-slate-500 uppercase">Avg Workout Time</span>
                <p className="text-lg font-black text-gym-accent mt-1">{insights.avgWorkoutDurationMinutes} <span className="text-xs font-normal text-slate-400">m</span></p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20">
                <span className="text-[9px] font-bold text-slate-500 uppercase">Crowd Category</span>
                <p className="text-lg font-black text-cyan-400 mt-1 uppercase text-xs truncate leading-normal">{insights.occupancyLevel}</p>
              </div>
            </div>

            {/* Alert banner */}
            <div className="p-3.5 rounded-xl border border-orange-500/10 bg-orange-500/5 text-xs text-slate-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-orange-400 uppercase tracking-wide text-[10px]">Gym Floor Alert</p>
                <p className="mt-0.5 leading-normal">{insights.crowdAlert}</p>
              </div>
            </div>
          </div>

          {/* AI business advice (5 cols) */}
          <div className="lg:col-span-5 glass-panel p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
                <Clock className="w-5 h-5 text-gym-accent" />
                <h3 className="font-bold text-sm text-white">Strategic Crowd Mitigation</h3>
              </div>
              <div className="text-xs text-slate-350 space-y-3 leading-relaxed">
                {insights.recommendations.split('\n').map((rec, idx) => (
                  <p key={idx} className="font-medium">{rec}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security Audit ledger */}
      <div className="glass-panel rounded-2xl overflow-hidden mt-6">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/10">
          <div>
            <h3 className="text-base font-bold text-white">System Security Ledger</h3>
            <p className="text-xs text-slate-400">Ledger tracking admin logins, payroll collections, and membership updates.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <ShieldAlert className="w-10 h-10 text-slate-700 animate-pulse-slow mb-3" />
              <p className="text-sm font-semibold text-slate-400">No system transactions logged.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Operator ID</th>
                  <th className="px-6 py-4">Access Level</th>
                  <th className="px-6 py-4">Action Event</th>
                  <th className="px-6 py-4">Transaction Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/30 transition text-xs">
                    <td className="px-6 py-4 font-mono text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-350">
                      {log.userId}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                        log.role.toLowerCase() === 'admin' 
                          ? 'bg-gym-accent/10 text-gym-accent' 
                          : log.role.toLowerCase() === 'trainer' 
                          ? 'bg-cyan-500/10 text-cyan-400' 
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {log.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-extrabold text-white">
                      {log.action}
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-medium max-w-sm truncate" title={log.details}>
                      {log.details}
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
