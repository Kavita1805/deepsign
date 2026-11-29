import React from 'react';
import { Camera, CameraOff, AlertCircle, RefreshCw, Layers } from 'lucide-react';
import { LandmarkOverlay } from './LandmarkOverlay';

export function WebcamPanel({
  videoRef,
  isStreaming,
  error,
  devices,
  selectedDeviceId,
  setSelectedDeviceId,
  startWebcam,
  stopWebcam,
  landmarks,
  handDetected,
  handCount
}) {
  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col h-full relative overflow-hidden">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isStreaming ? 'bg-emerald-500 animate-ping' : 'bg-slate-600'}`} />
          <span className="font-semibold text-slate-200 text-sm">Webcam Feed</span>
          {isStreaming && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${handDetected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
              {handDetected ? `${handCount} Hand${handCount > 1 ? 's' : ''} Tracked` : 'Searching for Hand...'}
            </span>
          )}
        </div>

        {/* Camera Device Switcher */}
        {devices.length > 1 && (
          <select
            value={selectedDeviceId}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            disabled={isStreaming}
            className="bg-slate-800/80 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {devices.map(d => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || `Camera ${d.deviceId.slice(0, 5)}...`}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Main Video Screen Container */}
      <div className="relative flex-1 bg-slate-950 rounded-xl border border-slate-800/80 overflow-hidden flex items-center justify-center min-h-[340px]">
        {/* Video Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover ${isStreaming ? 'block' : 'hidden'}`}
        />

        {/* Landmark Overlay Layer */}
        {isStreaming && (
          <LandmarkOverlay
            landmarks={landmarks}
            width={videoRef.current?.videoWidth || 640}
            height={videoRef.current?.videoHeight || 480}
          />
        )}

        {/* Stopped / Offline State Overlay */}
        {!isStreaming && !error && (
          <div className="flex flex-col items-center justify-center p-6 text-center space-y-3 text-slate-400">
            <div className="w-16 h-16 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
              <Camera size={32} />
            </div>
            <div>
              <p className="text-slate-200 font-medium">Camera is Off</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Click Start Camera below to begin MediaPipe hand tracking and real-time sign recognition.
              </p>
            </div>
          </div>
        )}

        {/* Error Alert Overlay */}
        {error && (
          <div className="flex flex-col items-center justify-center p-6 text-center space-y-3 text-rose-400 bg-rose-950/30 w-full h-full backdrop-blur-md">
            <AlertCircle size={40} className="text-rose-500 animate-bounce" />
            <div>
              <p className="font-semibold text-rose-200">Webcam Error</p>
              <p className="text-xs text-rose-300/80 mt-1 max-w-sm">{error}</p>
            </div>
            <button
              onClick={startWebcam}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-lg transition"
            >
              Retry Camera Access
            </button>
          </div>
        )}
      </div>

      {/* Control Action Buttons */}
      <div className="mt-4 flex items-center space-x-3">
        {!isStreaming ? (
          <button
            onClick={startWebcam}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center space-x-2 transition transform active:scale-95 cursor-pointer"
          >
            <Camera size={18} />
            <span>Start Camera</span>
          </button>
        ) : (
          <button
            onClick={stopWebcam}
            className="flex-1 py-3 px-4 bg-rose-600/90 hover:bg-rose-500 text-white font-semibold rounded-xl shadow-lg shadow-rose-600/20 flex items-center justify-center space-x-2 transition transform active:scale-95 cursor-pointer"
          >
            <CameraOff size={18} />
            <span>Stop Camera</span>
          </button>
        )}
      </div>
    </div>
  );
}
