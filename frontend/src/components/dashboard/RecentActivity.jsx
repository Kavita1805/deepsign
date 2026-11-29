import React from 'react';
import { History, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function RecentActivity({ history = [] }) {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <History size={18} className="text-blue-400" />
          <h3 className="font-semibold text-slate-200 text-sm">Recent Recognition Activity</h3>
        </div>
        <Link to="/history" className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center space-x-1">
          <span>View All</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-6 text-slate-500 text-xs">
          No recognition history recorded yet. Start live camera or practice signs to log activity.
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {history.slice(0, 6).map((item) => (
            <div key={item.id} className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between text-xs hover:border-slate-700 transition">
              <div className="flex items-center space-x-3">
                <span className="font-bold text-sm text-blue-300 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20">
                  {item.sign}
                </span>
                <span className="text-slate-400 capitalize">{item.mode || 'live'} Mode</span>
              </div>

              <div className="flex items-center space-x-3 text-slate-400">
                <span className="font-mono text-emerald-400">{Math.round(item.confidence * 100)}%</span>
                <span className="flex items-center space-x-1 text-[11px] text-slate-500">
                  <Clock size={12} />
                  <span>{item.timestamp}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
