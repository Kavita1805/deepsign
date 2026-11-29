import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Camera, CaseUpper, MessageSquare, 
  BookOpen, History, Upload, Info, Settings, Sparkles, Hand
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/live', label: 'Live Recognition', icon: Camera },
  { path: '/alphabet', label: 'Alphabet Mode (A-Z)', icon: CaseUpper },
  { path: '/word', label: 'Word Recognition', icon: MessageSquare },
  { path: '/sentence', label: 'Sentence Builder', icon: Sparkles },
  { path: '/video', label: 'Video Recognition', icon: Upload },
  { path: '/learn', label: 'Learn & Practice', icon: BookOpen },
  { path: '/history', label: 'Recognition History', icon: History },
  { path: '/about', label: 'About Project', icon: Info },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ isMobileOpen, setIsMobileOpen }) {
  return (
    <aside className={`fixed top-0 left-0 bottom-0 z-40 w-64 bg-slate-950/90 backdrop-blur-xl border-r border-slate-800/80 transition-transform duration-300 flex flex-col justify-between ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      {/* Brand Header */}
      <div>
        <div className="h-16 flex items-center space-x-3 px-6 border-b border-slate-800/80">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <Hand size={22} className="transform -rotate-12" />
          </div>
          <div>
            <h1 className="font-black text-lg text-white tracking-wider flex items-center space-x-1">
              <span>Deep</span>
              <span className="text-blue-400">Sign</span>
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">AI Accessibility</p>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="p-4 space-y-1.5 overflow-y-auto max-h-[calc(100vh-140px)]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/20 to-violet-600/20 text-blue-400 border border-blue-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer System Badge */}
      <div className="p-4 border-t border-slate-800/80">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300 font-medium">Model Active</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500">v1.0.0</span>
        </div>
      </div>
    </aside>
  );
}
