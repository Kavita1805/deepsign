import React, { useState } from 'react';
import { BookOpen, Award, CheckCircle2, Sparkles, Play } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { WebcamPanel } from '../components/recognition/WebcamPanel';
import { useWebcam } from '../hooks/useWebcam';
import { useRecognition } from '../hooks/useRecognition';
import { GESTURE_CONFIG } from '../utils/constants';

export function LearnSigns() {
  const [targetGestureKey, setTargetGestureKey] = useState('THUMBS_UP');
  const [score, setScore] = useState(0);

  const webcam = useWebcam();
  const recognition = useRecognition(webcam.isStreaming, webcam.captureFrameBase64, 'practice');

  const currentGesture = recognition.currentPrediction.gesture;
  const targetConfig = GESTURE_CONFIG[targetGestureKey] || GESTURE_CONFIG['THUMBS_UP'];
  const isMatch = webcam.isStreaming && currentGesture === targetGestureKey;

  const handleSelectPractice = (key) => {
    setTargetGestureKey(key);
    if (!webcam.isStreaming) {
      webcam.startWebcam();
    }
  };

  return (
    <PageContainer>
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-violet-500/10 rounded-xl border border-violet-500/20 text-violet-400">
            <BookOpen size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Gesture Reference & Practice Studio</h2>
            <p className="text-xs text-slate-400">Learn instructions for supported gestures and practice with real-time AI feedback</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
          <Award size={16} className="text-amber-400" />
          <span className="text-slate-300">Practice Score: <strong className="text-amber-300 font-bold">{score}</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Gesture Reference Cards */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-slate-200 text-sm border-b border-slate-800 pb-2">Supported Gestures Library</h3>
          <div className="max-h-[520px] overflow-y-auto space-y-2 pr-1">
            {Object.entries(GESTURE_CONFIG).map(([key, cfg]) => {
              const isSelected = targetGestureKey === key;
              return (
                <div
                  key={key}
                  className={`p-3 rounded-xl border transition-all space-y-1.5 ${
                    isSelected
                      ? 'bg-blue-600/20 border-blue-400 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{cfg.icon}</span>
                      <div>
                        <h4 className="font-bold text-slate-100 text-xs">{cfg.label}</h4>
                        <span className="text-[10px] text-blue-400 font-mono">Phrase: "{cfg.phrase}"</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSelectPractice(key)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border flex items-center space-x-1 transition cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      <Play size={12} />
                      <span>{isSelected ? 'Practicing' : 'Practice'}</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-tight">Meaning: {cfg.meaning}</p>
                  <p className="text-[10px] text-slate-500 italic">{cfg.instruction}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Practice Webcam & AI Match Feedback */}
        <div className="lg:col-span-2 space-y-6">
          {/* Target Practice Banner */}
          <div className="glass-panel rounded-2xl p-5 border-blue-500/20 bg-gradient-to-r from-blue-950/40 to-indigo-950/40 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">Active Practice Target</span>
              <div className="flex items-center space-x-3">
                <span className="text-3xl">{targetConfig.icon}</span>
                <h2 className="text-2xl font-black text-white">{targetConfig.label}</h2>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Instruction: {targetConfig.instruction}
              </p>
            </div>

            <div className="text-right">
              {isMatch ? (
                <div className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl font-bold text-xs flex items-center space-x-2 animate-bounce">
                  <CheckCircle2 size={18} />
                  <span>GESTURE MATCHED!</span>
                </div>
              ) : (
                <div className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl font-medium text-xs">
                  {webcam.isStreaming ? 'Form gesture in camera...' : 'Start Camera to Practice'}
                </div>
              )}
            </div>
          </div>

          {/* Webcam Panel */}
          <div className="min-h-[400px]">
            <WebcamPanel
              videoRef={webcam.videoRef}
              isStreaming={webcam.isStreaming}
              error={webcam.error}
              devices={webcam.devices}
              selectedDeviceId={webcam.selectedDeviceId}
              setSelectedDeviceId={webcam.setSelectedDeviceId}
              startWebcam={webcam.startWebcam}
              stopWebcam={webcam.stopWebcam}
              landmarks={recognition.currentPrediction.landmarks}
              handDetected={recognition.currentPrediction.hand_detected}
              handCount={recognition.currentPrediction.hand_count}
            />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
