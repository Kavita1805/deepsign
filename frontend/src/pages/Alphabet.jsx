import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { WebcamPanel } from '../components/recognition/WebcamPanel';
import { PredictionCard } from '../components/recognition/PredictionCard';
import { SentenceBuilder } from '../components/sentence/SentenceBuilder';
import { useWebcam } from '../hooks/useWebcam';
import { useRecognition } from '../hooks/useRecognition';
import { ALPHABET_LIST } from '../utils/constants';
import { CaseUpper, CheckCircle } from 'lucide-react';

export function Alphabet() {
  const [sentence, setSentence] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('A');

  const webcam = useWebcam();
  const recognition = useRecognition(webcam.isStreaming, webcam.captureFrameBase64, 'alphabet');

  const handleConfirmLetter = (letter) => {
    if (!letter || letter === 'Uncertain Sign' || letter === 'No Hand Detected') return;
    setSentence(prev => prev ? `${prev}${letter}` : letter);
  };

  return (
    <PageContainer>
      {/* Header Info */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-violet-500/10 rounded-xl border border-violet-500/20 text-violet-400">
            <CaseUpper size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Sign Language Alphabet Recognition (A–Z)</h2>
            <p className="text-xs text-slate-400">Recognize individual letter gestures and spell out words character by character</p>
          </div>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          Mode: <strong className="text-violet-300">Alphabet Spelling</strong>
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

        <div className="lg:col-span-1 space-y-4">
          <PredictionCard
            prediction={recognition.currentPrediction}
            onAppendWord={(sign) => handleConfirmLetter(sign)}
            mode="alphabet"
          />
        </div>
      </div>

      {/* Alphabet Reference Grid */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <h3 className="font-semibold text-slate-200 text-sm">Supported Alphabet Library (26 Letters)</h3>
        <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-13 gap-2">
          {ALPHABET_LIST.map(letter => {
            const isCurrentMatch = recognition.currentPrediction.sign === letter;
            return (
              <button
                key={letter}
                onClick={() => setSelectedLetter(letter)}
                className={`py-2 px-1 rounded-xl font-bold text-sm text-center border transition-all ${
                  isCurrentMatch
                    ? 'bg-blue-600 text-white border-blue-400 scale-105 shadow-lg shadow-blue-500/30 animate-pulse'
                    : selectedLetter === letter
                    ? 'bg-slate-800 text-blue-300 border-blue-500/50'
                    : 'bg-slate-900/60 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentence Builder */}
      <SentenceBuilder
        sentence={sentence}
        setSentence={setSentence}
      />
    </PageContainer>
  );
}
