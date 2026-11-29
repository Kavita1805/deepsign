import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { SentenceBuilder } from '../components/sentence/SentenceBuilder';
import { Sparkles, MessageSquare } from 'lucide-react';
import { WORD_LIST, ALPHABET_LIST } from '../utils/constants';

export function SentenceBuilderPage() {
  const [sentence, setSentence] = useState('Hello Welcome to DeepSign Sign Language System');

  const handleQuickAdd = (token) => {
    setSentence(prev => prev ? `${prev.trim()} ${token}` : token);
  };

  return (
    <PageContainer>
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
            <Sparkles size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Dedicated Sentence Composition & Speech Studio</h2>
            <p className="text-xs text-slate-400">Compose, edit, format, and synthesize speech from sign language phrases</p>
          </div>
        </div>
      </div>

      <SentenceBuilder
        sentence={sentence}
        setSentence={setSentence}
      />

      {/* Quick Word & Letter Insertion Trays */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Words Tray */}
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-slate-200 text-sm flex items-center space-x-2">
            <MessageSquare size={16} className="text-emerald-400" />
            <span>Quick Word Insert</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {WORD_LIST.map(w => (
              <button
                key={w}
                onClick={() => handleQuickAdd(w)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-emerald-600/20 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-300 text-xs font-semibold rounded-lg border border-slate-800 transition cursor-pointer"
              >
                + {w}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Alphabet Letters Tray */}
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-slate-200 text-sm flex items-center space-x-2">
            <Sparkles size={16} className="text-violet-400" />
            <span>Quick Character Insert</span>
          </h3>
          <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5">
            {ALPHABET_LIST.map(l => (
              <button
                key={l}
                onClick={() => setSentence(prev => `${prev}${l}`)}
                className="py-1 px-1 bg-slate-900 hover:bg-violet-600/20 hover:border-violet-500/40 text-slate-300 hover:text-violet-300 text-xs font-bold rounded border border-slate-800 transition cursor-pointer text-center"
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
