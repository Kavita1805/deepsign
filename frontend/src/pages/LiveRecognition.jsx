import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { WebcamPanel } from '../components/recognition/WebcamPanel';
import { PredictionCard } from '../components/recognition/PredictionCard';
import { SentenceBuilder } from '../components/sentence/SentenceBuilder';
import { useWebcam } from '../hooks/useWebcam';
import { useRecognition } from '../hooks/useRecognition';
import { Sliders, Camera } from 'lucide-react';

export function LiveRecognition() {
  const [mode, setMode] = useState('live');
  const [customThreshold, setCustomThreshold] = useState(0.60);
  const [sentence, setSentence] = useState('');

  const webcam = useWebcam();
  const recognition = useRecognition(webcam.isStreaming, webcam.captureFrameBase64, mode, customThreshold);

  return (
    <PageContainer>
      {/* Top Config Header */}
      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
            <Camera size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-sm">Real-Time Sign Recognition Workspace</h2>
            <p className="text-xs text-slate-400">MediaPipe landmark extraction & TensorFlow model prediction</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400 font-medium">Confidence:</span>
            <input
              type="range"
              min="0.40"
              max="0.90"
              step="0.05"
              value={customThreshold}
              onChange={(e) => setCustomThreshold(parseFloat(e.target.value))}
              className="w-24 accent-blue-500 cursor-pointer"
            />
            <span className="font-mono text-blue-400 font-semibold">{Math.round(customThreshold * 100)}%</span>
          </div>

          <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold">
            {['live', 'alphabet', 'word'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-lg capitalize transition ${mode === m ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {m} Mode
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main recognition grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-h-[460px]">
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
            onAppendWord={(sign) => setSentence(prev => prev ? `${prev} ${sign}` : sign)}
            mode={mode}
          />
        </div>
      </div>

      {/* Integrated Sentence Construction */}
      <SentenceBuilder
        sentence={sentence}
        setSentence={setSentence}
      />
    </PageContainer>
  );
}
