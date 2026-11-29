import React, { useState } from 'react';
import { Upload, Film, CheckCircle2, AlertCircle, Loader2, Play, Volume2, Copy, Check } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { recognizeVideo } from '../services/api';
import { speechService } from '../services/speech';

export function VideoRecognition() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    if (!selected.type.startsWith('video/')) {
      setError("Please select a valid video file (MP4, WEBM, MOV, AVI).");
      return;
    }

    if (selected.size > 50 * 1024 * 1024) {
      setError("File size exceeds 50MB limit.");
      return;
    }

    setError(null);
    setResult(null);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await recognizeVideo(formData);
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Failed to process video file.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result?.composed_text) return;
    navigator.clipboard.writeText(result.composed_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (result?.composed_text) {
      speechService.speak(result.composed_text);
    }
  };

  return (
    <PageContainer>
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
            <Film size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Video File Upload Sign Recognition</h2>
            <p className="text-xs text-slate-400">Extract frames and recognize sign sequences from uploaded video files</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Dropzone & Video Preview */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-200 text-sm">Select or Drop Video File</h3>

            {/* File Dropzone */}
            <label className="border-2 border-dashed border-slate-700 hover:border-blue-500/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-950/50 group">
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-14 h-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-blue-400 group-hover:scale-110 transition">
                <Upload size={24} />
              </div>
              <p className="text-slate-200 font-medium text-sm mt-3">
                {file ? file.name : 'Click to Browse or Drag Video File'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Supports MP4, WEBM, MOV (Max 50MB)</p>
            </label>

            {/* Video Preview */}
            {previewUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-black aspect-video max-h-56">
                <video src={previewUrl} controls className="w-full h-full object-contain" />
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center space-x-2">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Extracting Hand Landmarks & Processing...</span>
              </>
            ) : (
              <>
                <Play size={18} />
                <span>Process & Recognize Video Signs</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Processing Results & Timeline */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-slate-200 text-sm">Recognition Sequence Output</h3>

          {!result && !loading && (
            <div className="text-center py-16 text-slate-500 text-xs space-y-2">
              <Film size={32} className="mx-auto text-slate-700" />
              <p>Upload a video on the left and click process to view sign language recognition results.</p>
            </div>
          )}

          {loading && (
            <div className="text-center py-16 text-blue-400 text-xs space-y-3">
              <Loader2 size={36} className="animate-spin mx-auto text-blue-500" />
              <p className="font-semibold">Sampling video frames via OpenCV & MediaPipe...</p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              {/* Summary Stats */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                  <span className="text-slate-400 block text-[11px]">Video Duration</span>
                  <span className="font-bold text-white text-base">{result.duration_seconds}s</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                  <span className="text-slate-400 block text-[11px]">Frames Analyzed</span>
                  <span className="font-bold text-white text-base">{result.total_frames}</span>
                </div>
              </div>

              {/* Composed Sentence Display */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <span className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">Recognized Sentence</span>
                <p className="text-xl font-bold text-white gradient-text">
                  {result.composed_text || "No distinct signs recognized in video."}
                </p>

                <div className="flex items-center space-x-2 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={handleCopy}
                    disabled={!result.composed_text}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 flex items-center space-x-1.5 transition"
                  >
                    {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={handleSpeak}
                    disabled={!result.composed_text}
                    className="px-3 py-1 bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 text-xs font-medium rounded-lg border border-violet-500/30 flex items-center space-x-1.5 transition"
                  >
                    <Volume2 size={14} />
                    <span>Speak</span>
                  </button>
                </div>
              </div>

              {/* Timestamp Timeline */}
              {result.sequence && result.sequence.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-400">Timestamp Timeline</span>
                  <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1 text-xs">
                    {result.sequence.map((item, idx) => (
                      <div key={idx} className="bg-slate-900/60 border border-slate-800/80 rounded-lg px-3 py-2 flex items-center justify-between">
                        <span className="font-mono text-slate-400">{item.timestamp}</span>
                        <span className="font-bold text-blue-300">{item.sign}</span>
                        <span className="text-emerald-400 font-mono">{Math.round(item.confidence * 100)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
