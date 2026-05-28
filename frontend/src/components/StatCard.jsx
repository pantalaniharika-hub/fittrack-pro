import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function StatCard({ title, value, icon: Icon, trend, trendType = 'up', colorClass = 'text-gym-accent bg-gym-accent/10 border-gym-accent/20' }) {
  return (
    <div className="glass-panel p-6 rounded-2xl glow-green transition-all duration-300 hover:translate-y-[-2px] relative overflow-hidden flex flex-col justify-between h-36">
      {/* Top Section */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-400 tracking-wider uppercase">
          {title}
        </span>
        <div className={`p-2.5 rounded-xl border ${colorClass} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex items-end justify-between mt-3">
        <span className="text-2xl lg:text-3xl font-black font-display text-slate-800 dark:text-white leading-none">
          {value}
        </span>
        {trend && (
          <div className={`flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-bold leading-none ${trendType === 'up' ? 'text-lime-500 bg-lime-500/10' : 'text-rose-500 bg-rose-500/10'}`}>
            {trendType === 'up' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            <span>{trend}</span>
          </div>
        )}
      </div>
    </div>
  );
}
