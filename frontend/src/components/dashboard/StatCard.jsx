import React from 'react';

export function StatCard({ title, value, subtitle, icon: Icon, color = 'blue' }) {
  const colorStyles = {
    blue: 'from-blue-500/10 to-indigo-500/10 border-blue-500/20 text-blue-400',
    violet: 'from-violet-500/10 to-purple-500/10 border-violet-500/20 text-violet-400',
    emerald: 'from-emerald-500/10 to-teal-500/10 border-emerald-500/20 text-emerald-400',
    amber: 'from-amber-500/10 to-orange-500/10 border-amber-500/20 text-amber-400'
  };

  return (
    <div className={`glass-panel rounded-2xl p-5 border bg-gradient-to-br ${colorStyles[color] || colorStyles.blue} space-y-3`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        {Icon && (
          <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-800">
            <Icon size={18} />
          </div>
        )}
      </div>
      <div>
        <h3 className="text-3xl font-black text-white tracking-tight">{value}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
