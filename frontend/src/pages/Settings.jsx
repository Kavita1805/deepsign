import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Cpu, RefreshCw, Database, Sliders, CheckCircle2, AlertCircle, Play, Camera } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { getModelStatus, getDatasetStats, triggerTraining, getTrainingStatus, collectSample } from '../services/api';
import { WebcamPanel } from '../components/recognition/WebcamPanel';
import { useWebcam } from '../hooks/useWebcam';
import { useRecognition } from '../hooks/useRecognition';

export function Settings() {
  const [modelStatus, setModelStatus] = useState(null);
  const [datasetStats, setDatasetStats] = useState(null);
  const [epochs, setEpochs] = useState(30);
  const [trainingState, setTrainingState] = useState(null);
  const [trainingMessage, setTrainingMessage] = useState('');
  const [isTraining, setIsTraining] = useState(false);

  // Custom Sample Collector state
  const [customLabel, setCustomLabel] = useState('');
  const [collectedCount, setCollectedCount] = useState(0);

  const webcam = useWebcam();
  const recognition = useRecognition(webcam.isStreaming, webcam.captureFrameBase64, 'collect');

  const loadSettingsData = async () => {
    try {
      const [mStatus, dStats, tStatus] = await Promise.all([
        getModelStatus(),
        getDatasetStats(),
        getTrainingStatus()
      ]);
      setModelStatus(mStatus);
      setDatasetStats(dStats);
      if (tStatus?.training_state) {
        setTrainingState(tStatus.training_state);
        setIsTraining(tStatus.training_state.is_training);
      }
    } catch (err) {
      console.warn("Failed to load settings data:", err);
    }
  };

  useEffect(() => {
    loadSettingsData();
  }, []);

  const handleStartTraining = async () => {
    setIsTraining(true);
    setTrainingMessage("Initiating training task...");
    try {
      const res = await triggerTraining(epochs);
      setTrainingMessage(res.message);

      // Poll training status every 2 seconds
      const pollInterval = setInterval(async () => {
        const statusRes = await getTrainingStatus();
        const state = statusRes.training_state;
        setTrainingState(state);
        if (state) {
          setTrainingMessage(state.progress || state.status);
          if (!state.is_training) {
            setIsTraining(false);
            clearInterval(pollInterval);
            loadSettingsData();
          }
        }
      }, 2000);
    } catch (err) {
      setTrainingMessage(`Error starting training: ${err.message}`);
      setIsTraining(false);
    }
  };

  const handleCollectSample = async () => {
    if (!customLabel || !customLabel.strip()) {
      alert("Please enter a sign label first.");
      return;
    }
    const landmarks = recognition.currentPrediction.landmarks;
    if (!recognition.currentPrediction.hand_detected || !landmarks || landmarks.length === 0) {
      alert("No hand detected in camera feed. Place hand in view to record sample.");
      return;
    }

    // Convert raw landmarks back to 126 vector format
    const landmarksVector = [];
    landmarks.forEach(hand => {
      hand.landmarks.forEach(lm => {
        landmarksVector.push(lm.x, lm.y, lm.z);
      });
    });

    try {
      const res = await collectSample(customLabel.trim(), landmarksVector);
      setCollectedCount(res.total_samples_for_label);
      loadSettingsData();
    } catch (err) {
      alert(`Error collecting sample: ${err.message}`);
    }
  };

  return (
    <PageContainer>
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-slate-800 rounded-xl border border-slate-700 text-slate-300">
            <SettingsIcon size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">System Configuration & Model Training Studio</h2>
            <p className="text-xs text-slate-400">Manage dataset collection, TensorFlow model retraining, and system thresholds</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Model Retraining Studio */}
        <div className="glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Cpu size={18} className="text-violet-400" />
            <h3 className="font-semibold text-slate-200 text-sm">Model Training Engine</h3>
          </div>

          {modelStatus && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Model Load State:</span>
                <span className="font-bold text-emerald-400">{modelStatus.loaded ? 'Active (.keras)' : 'Not Loaded'}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Classes Trained:</span>
                <span className="font-mono text-white">{modelStatus.num_classes}</span>
              </div>
              {modelStatus.metadata?.test_accuracy && (
                <div className="flex justify-between text-slate-300">
                  <span>Test Accuracy:</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {(modelStatus.metadata.test_accuracy * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Training Controls */}
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-medium">Training Epochs</label>
              <input
                type="number"
                min="5"
                max="100"
                value={epochs}
                onChange={(e) => setEpochs(parseInt(e.target.value) || 30)}
                disabled={isTraining}
                className="w-full bg-slate-900 border border-slate-800 text-white text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>

            <button
              onClick={handleStartTraining}
              disabled={isTraining}
              className="w-full py-3 px-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-violet-500/25 flex items-center justify-center space-x-2 transition cursor-pointer"
            >
              <RefreshCw size={16} className={isTraining ? 'animate-spin' : ''} />
              <span>{isTraining ? 'Training in Progress...' : 'Re-Train Static Gesture Model'}</span>
            </button>

            {trainingMessage && (
              <div className={`p-3 rounded-xl text-xs font-mono border ${isTraining ? 'bg-blue-500/10 border-blue-500/30 text-blue-300' : 'bg-slate-900 border-slate-800 text-slate-300'}`}>
                {trainingMessage}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Custom Sample Collector Studio */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Database size={18} className="text-blue-400" />
            <h3 className="font-semibold text-slate-200 text-sm">Custom Landmark Sample Collector</h3>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-medium">Target Sign Label to Collect</label>
              <input
                type="text"
                placeholder="e.g. Hello, Thank You, A, B..."
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-white text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Compact Webcam for Sample Recording */}
            <div className="min-h-[260px]">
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

            <button
              onClick={handleCollectSample}
              disabled={!webcam.isStreaming || !customLabel}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-semibold text-xs rounded-xl shadow border border-blue-400/30 flex items-center justify-center space-x-2 transition cursor-pointer"
            >
              <Camera size={16} />
              <span>Capture Landmark Sample ({collectedCount} Saved)</span>
            </button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
