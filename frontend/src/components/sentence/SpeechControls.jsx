import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Settings2 } from 'lucide-react';
import { speechService } from '../../services/speech';

export function SpeechControls({ text }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (speechService.isSupported()) {
      const availableVoices = speechService.getVoices();
      setVoices(availableVoices);
      if (speechService.selectedVoice) {
        setSelectedVoice(speechService.selectedVoice.name);
      }
    } else {
      setError("Speech synthesis API is not supported in this browser environment.");
    }
  }, []);

  const handleVoiceChange = (e) => {
    const voiceName = e.target.value;
    setSelectedVoice(voiceName);
    speechService.setVoice(voiceName);
  };

  const handleSpeak = () => {
    if (!text || !text.trim()) return;
    setError(null);
    setIsPlaying(true);
    setIsPaused(false);

    speechService.speak(
      text,
      () => {
        setIsPlaying(false);
        setIsPaused(false);
      },
      (err) => {
        setError(err);
        setIsPlaying(false);
        setIsPaused(false);
      }
    );
  };

  const handlePause = () => {
    speechService.pause();
    setIsPaused(true);
  };

  const handleResume = () => {
    speechService.resume();
    setIsPaused(false);
  };

  const handleStop = () => {
    speechService.stop();
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Volume2 size={18} className="text-violet-400" />
          <span className="text-xs font-semibold text-slate-200">Text-to-Speech Controls</span>
        </div>

        {/* Voice Selector */}
        {voices.length > 0 && (
          <select
            value={selectedVoice}
            onChange={handleVoiceChange}
            className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-violet-500 max-w-[200px] truncate"
          >
            {voices.map(v => (
              <option key={v.name} value={v.name}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <p className="text-xs text-amber-400 bg-amber-500/10 p-2 rounded border border-amber-500/20">{error}</p>
      )}

      {/* Control Buttons */}
      <div className="flex items-center space-x-3">
        {!isPlaying ? (
          <button
            onClick={handleSpeak}
            disabled={!text || !text.trim()}
            className="flex-1 py-2 px-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 text-white text-xs font-semibold rounded-lg shadow-md flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <Play size={16} />
            <span>Speak Sentence</span>
          </button>
        ) : isPaused ? (
          <button
            onClick={handleResume}
            className="flex-1 py-2 px-4 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-md flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <Play size={16} />
            <span>Resume Speech</span>
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex-1 py-2 px-4 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-md flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <Pause size={16} />
            <span>Pause Speech</span>
          </button>
        )}

        {isPlaying && (
          <button
            onClick={handleStop}
            className="py-2 px-4 bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-md flex items-center justify-center space-x-1.5 transition cursor-pointer"
          >
            <Square size={14} />
            <span>Stop</span>
          </button>
        )}
      </div>
    </div>
  );
}
