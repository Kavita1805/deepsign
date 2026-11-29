import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Trash2, Search, Copy, Check, RefreshCw } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { getHistory, deleteHistoryEntry, clearHistory } from '../services/api';

export function History() {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const fetchHistoryData = async () => {
    setLoading(true);
    try {
      const data = await getHistory(100);
      setHistoryList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to fetch history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryEntry(id);
      setHistoryList(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Failed to delete entry:", err);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Are you sure you want to clear all recognition history records?")) return;
    try {
      await clearHistory();
      setHistoryList([]);
    } catch (err) {
      console.error("Failed to clear history:", err);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredHistory = historyList.filter(item =>
    item.sign.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.mode && item.mode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <PageContainer>
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400">
            <HistoryIcon size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Recognition History & Audit Logs</h2>
            <p className="text-xs text-slate-400">Persisted in SQLite database (`deepsign_history.db`)</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Search Box */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-500 w-48"
            />
          </div>

          <button
            onClick={fetchHistoryData}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl transition"
            title="Refresh History"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={handleClearAll}
            disabled={historyList.length === 0}
            className="px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 disabled:opacity-40 text-xs font-semibold rounded-xl border border-rose-500/30 flex items-center space-x-1.5 transition cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel rounded-2xl p-4 overflow-x-auto">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            {searchTerm ? 'No history entries matching search term.' : 'No recognition history recorded yet.'}
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Recognized Sign</th>
                <th className="py-3 px-4">Confidence</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredHistory.map((row) => (
                <tr key={row.id} className="hover:bg-slate-900/50 transition">
                  <td className="py-3 px-4 font-mono text-slate-500">#{row.id}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-blue-300 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20">
                      {row.sign}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-emerald-400 font-semibold">
                      {Math.round(row.confidence * 100)}%
                    </span>
                  </td>
                  <td className="py-3 px-4 capitalize text-slate-400">{row.mode || 'live'}</td>
                  <td className="py-3 px-4 text-slate-400 font-mono">{row.timestamp}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleCopy(row.id, row.sign)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition"
                      title="Copy Sign Text"
                    >
                      {copiedId === row.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    </button>
                    <button
                      onClick={() => handleDelete(row.id)}
                      className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/30 transition"
                      title="Delete Record"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </PageContainer>
  );
}
