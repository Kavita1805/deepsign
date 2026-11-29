import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { WebcamPanel } from '../components/recognition/WebcamPanel';
import { PredictionCard } from '../components/recognition/PredictionCard';
import { SentenceBuilder } from '../components/sentence/SentenceBuilder';
import { useWebcam } from '../hooks/useWebcam';
import { useRecognition } from '../hooks/useRecognition';
import { GESTURE_CONFIG } from '../utils/constants';
import { MessageSquare, Sparkles } from 'lucide-react';

export function WordRecognition() {
  const [sentence, setSentence] = useState('');

  const webcam = useWebcam();
  const recognition = useRecognition(webcam.isStreaming, webcam.captureFrameBase64, 'word');

  return (
    <PageContainer>
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
            <MessageSquare size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Supported Gesture Vocabulary</h2>
            <p className="text-xs text-slate-400">Recognize predefined hand gestures and convert them into sentence phrases</p>
          </div>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          Supported Classes: <strong className="text-emerald-300">8 Gestures</strong>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-h-[440px]">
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

        <div className="lg:col-span-1">
          <PredictionCard
            prediction={recognition.currentPrediction}
            onAppendWord={(phrase) => setSentence(prev => prev ? `${prev} ${phrase}` : phrase)}
          />
        </div>
      </div>

      {/* Gesture Library Grid */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <h3 className="font-semibold text-slate-200 text-sm">Target Gesture Classes & Phrase Mappings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(GESTURE_CONFIG).map(([key, item]) => {
            const isMatch = recognition.currentPrediction.gesture === key;
            return (
              <div
                key={key}
                className={`p-3.5 rounded-xl border transition-all duration-200 space-y-1.5 ${
                  isMatch
                    ? 'bg-emerald-600/30 border-emerald-400 shadow-lg scale-105'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-[11px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    "{item.phrase}"
                  </span>
                </div>
                <h4 className="font-bold text-slate-100 text-xs">{item.label}</h4>
                <p className="text-[11px] text-slate-400 leading-tight">{item.meaning}</p>
              </div>
            );
          })}
        </div>
      </div>

      <SentenceBuilder
        sentence={sentence}
        setSentence={setSentence}
      />
    </PageContainer>
  );
}
