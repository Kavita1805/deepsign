import React from 'react';

export function ConfidenceIndicator({ confidence, isCertain, threshold = 0.60 }) {
  const percentage = Math.round((confidence || 0) * 100);

  let barColor = 'bg-emerald-500';
  let textColor = 'text-emerald-400';
  let badgeBg = 'bg-emerald-500/10 border-emerald-500/30';

  if (!isCertain || percentage < threshold * 100) {
    barColor = 'bg-amber-500';
    textColor = 'text-amber-400';
    badgeBg = 'bg-amber-500/10 border-amber-500/30';
  }

  if (percentage < 40) {
    barColor = 'bg-rose-500';
    textColor = 'text-rose-400';
    badgeBg = 'bg-rose-500/10 border-rose-500/30';
  }

  return (
    <div className="w-full space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-400 font-medium">Confidence Score</span>
        <span className={`font-semibold ${textColor} border ${badgeBg} px-2 py-0.5 rounded-md`}>
          {percentage}%
        </span>
      </div>
      <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden p-0.5 border border-slate-700/50">
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${barColor}`}
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>
    </div>
  );
}
