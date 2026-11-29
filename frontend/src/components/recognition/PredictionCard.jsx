import React from 'react';
import { Sparkles, Plus, AlertCircle, CheckCircle2, HelpCircle, Hand } from 'lucide-react';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { GESTURE_CONFIG } from '../../utils/constants';

export function PredictionCard({ prediction, onAppendWord }) {
  const {
    gesture,
    display_label,
    meaning,
    phrase,
    confidence,
    is_certain,
    hand_detected,
    status,
    last_confirmed,
    hand_features,
    all_probabilities,
    threshold_used
  } = prediction || {};

  const isNoHand = gesture === 'NO_HAND' || !hand_detected;
  const isUnknown = gesture === 'UNKNOWN';
  const isConfirmed = status === 'Gesture Confirmed' || is_certain;

  // Status color styles
  const statusBadges = {
    'Gesture Confirmed': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse',
    'Recognizing': 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    'Unknown Gesture': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    'No Hand Detected': 'bg-slate-800 text-slate-400 border-slate-700',
    'Detecting Hand': 'bg-purple-500/20 text-purple-300 border-purple-500/40'
  };

  const gestureMeta = GESTURE_CONFIG[gesture] || {};

  return (
    <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between h-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20 text-blue-400">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-200 text-sm">Real-Time Prediction</h3>
            <p className="text-xs text-slate-400">Deterministic & DNN Pipeline</p>
          </div>
        </div>

        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${statusBadges[status] || statusBadges['Recognizing']}`}>
          {status || 'Detecting Hand'}
        </span>
      </div>

      {/* Main Prediction Display Box */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 text-center flex flex-col items-center justify-center flex-1 relative overflow-hidden space-y-2">
        {isNoHand ? (
          <div className="space-y-2 py-4">
            <span className="text-4xl block">✋</span>
            <p className="text-slate-300 font-semibold text-sm">Show your hand to the camera</p>
            <p className="text-xs text-slate-500 max-w-xs">Place your hand in view to track 21 3D landmarks.</p>
          </div>
        ) : isUnknown ? (
          <div className="space-y-2 py-4 text-amber-400">
            <HelpCircle size={36} className="mx-auto text-amber-500" />
            <h2 className="text-2xl font-bold text-amber-300">Unknown Gesture</h2>
            <p className="text-xs text-slate-400 max-w-xs">
              Hand configuration does not match any defined gesture rule.
            </p>
          </div>
        ) : (
          <div className="space-y-2 py-2">
            <span className="text-3xl block">{gestureMeta.icon || '✋'}</span>
            <h2 className="text-3xl font-black text-white tracking-tight gradient-text">
              {display_label || gesture}
            </h2>
            <p className="text-xs text-blue-300 font-medium bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full inline-block">
              Meaning: {meaning || 'Valid Gesture'}
            </p>
          </div>
        )}
      </div>

      {/* Finger Extension Feature Indicator Bar */}
      {hand_detected && hand_features && Object.keys(hand_features).length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-2.5 space-y-1.5 text-xs">
          <span className="text-slate-400 text-[11px] font-medium block">Finger Extension States</span>
          <div className="grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
            <div className={`p-1 rounded border ${hand_features.thumb_ext ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
              Thumb
            </div>
            <div className={`p-1 rounded border ${hand_features.index_ext ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
              Index
            </div>
            <div className={`p-1 rounded border ${hand_features.middle_ext ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
              Middle
            </div>
            <div className={`p-1 rounded border ${hand_features.ring_ext ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
              Ring
            </div>
            <div className={`p-1 rounded border ${hand_features.pinky_ext ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
              Pinky
            </div>
          </div>
        </div>
      )}

      {/* Confidence Indicator */}
      {hand_detected && (
        <ConfidenceIndicator
          confidence={confidence}
          isCertain={is_certain}
          threshold={threshold_used || 0.60}
        />
      )}

      {/* Action Button: Append Phrase to Sentence */}
      {onAppendWord && (
        <button
          onClick={() => onAppendWord(phrase || display_label)}
          disabled={!hand_detected || isUnknown || !phrase}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl shadow-md flex items-center justify-center space-x-2 transition cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Phrase "{phrase || display_label}" to Sentence</span>
        </button>
      )}
    </div>
  );
}
