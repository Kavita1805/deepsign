import React, { useEffect, useState } from 'react';
import { Menu, Wifi, WifiOff, Cpu, RefreshCw } from 'lucide-react';
import { checkHealth, getModelStatus } from '../../services/api';

export function Header({ title, onToggleMobileMenu }) {
  const [healthStatus, setHealthStatus] = useState({ online: false, numClasses: 0 });
  const [loading, setLoading] = useState(false);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await checkHealth();
      setHealthStatus({
        online: res.status === 'online',
        numClasses: res.supported_classes || 0
      });
    } catch (err) {
      setHealthStatus({ online: false, numClasses: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center space-x-4">
        <button
          onClick={onToggleMobileMenu}
          className="md:hidden text-slate-400 hover:text-white p-1 rounded-lg focus:outline-none"
        >
          <Menu size={24} />
        </button>
        <h2 className="text-lg font-bold text-slate-100 tracking-tight">{title}</h2>
      </div>

      <div className="flex items-center space-x-3 text-xs">
        {/* Model Info Badge */}
        <div className="hidden sm:flex items-center space-x-2 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
          <Cpu size={14} className="text-violet-400" />
          <span>Model: <strong className="text-violet-300">{healthStatus.numClasses} Signs Loaded</strong></span>
        </div>

        {/* Connection Status Badge */}
        <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium border ${healthStatus.online ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/10 text-rose-300 border-rose-500/30'}`}>
          {healthStatus.online ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{healthStatus.online ? 'Backend Online' : 'Backend Disconnected'}</span>
        </div>

        {/* Manual Refresh Status Button */}
        <button
          onClick={fetchStatus}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg transition"
          title="Refresh Backend Status"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
    </header>
  );
}
