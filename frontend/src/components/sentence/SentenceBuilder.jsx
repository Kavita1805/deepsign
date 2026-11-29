import React, { useState } from 'react';
import { Type, RotateCcw, Trash2, Copy, Check, Volume2, Sparkles } from 'lucide-react';
import { SpeechControls } from './SpeechControls';

export function SentenceBuilder({ sentence, setSentence, wordList = [] }) {
  const [copied, setCopied] = useState(false);

  const handleAppendWord = (word) => {
    if (!word) return;
    setSentence(prev => prev ? `${prev.trim()} ${word}` : word);
  };

  const handleUndo = () => {
    setSentence(prev => {
      if (!prev) return '';
      const words = prev.trim().split(/\s+/);
      words.pop();
      return words.join(' ');
    });
  };

  const handleClear = () => {
    setSentence('');
  };

  const handlePunctuation = (mark) => {
    setSentence(prev => prev ? `${prev.trim()}${mark} ` : '');
  };

  const handleCopy = () => {
    if (!sentence) return;
    navigator.clipboard.writeText(sentence);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-violet-500/10 rounded-xl border border-violet-500/20 text-violet-400">
            <Type size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-base">Sentence Construction Engine</h3>
            <p className="text-xs text-slate-400">Combine recognized signs into accessible sentences</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleUndo}
            disabled={!sentence}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-medium rounded-lg border border-slate-700/80 flex items-center space-x-1.5 transition cursor-pointer"
            title="Undo Last Word"
          >
            <RotateCcw size={14} />
            <span>Undo</span>
          </button>

          <button
            onClick={handleClear}
            disabled={!sentence}
            className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 disabled:opacity-40 text-xs font-medium rounded-lg border border-rose-500/30 flex items-center space-x-1.5 transition cursor-pointer"
            title="Clear All Text"
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Main Sentence Output Display */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 min-h-[120px] flex flex-col justify-between relative shadow-inner">
        <textarea
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          placeholder="Recognized signs will accumulate here. You can also edit or type directly..."
          className="w-full bg-transparent text-xl font-medium text-white placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
          rows={3}
        />

        {/* Action Toolbar Inside Box */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 mt-2">
          {/* Quick Punctuation Buttons */}
          <div className="flex items-center space-x-1">
            <span className="text-[11px] text-slate-500 font-medium mr-1">Punctuation:</span>
            {['.', ',', '!', '?'].map(p => (
              <button
                key={p}
                onClick={() => handlePunctuation(p)}
                className="w-7 h-7 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded border border-slate-700 flex items-center justify-center transition cursor-pointer"
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => handleAppendWord(' ')}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs rounded border border-slate-700 transition cursor-pointer"
            >
              [Space]
            </button>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            disabled={!sentence}
            className="px-3 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 disabled:opacity-40 text-xs font-semibold rounded-lg border border-blue-500/30 flex items-center space-x-1.5 transition cursor-pointer"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </button>
        </div>
      </div>

      {/* Speech Controls Bar */}
      <SpeechControls text={sentence} />
    </div>
  );
}
