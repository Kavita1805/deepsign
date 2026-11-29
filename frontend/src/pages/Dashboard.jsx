import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, BookOpen, Cpu, Database, History, ArrowRight, Sparkles, Activity } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { StatCard } from '../components/dashboard/StatCard';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { WebcamPanel } from '../components/recognition/WebcamPanel';
import { PredictionCard } from '../components/recognition/PredictionCard';
import { useWebcam } from '../hooks/useWebcam';
import { useRecognition } from '../hooks/useRecognition';
import { getModelStatus, getDatasetStats, getHistory } from '../services/api';

export function Dashboard() {
  const [stats, setStats] = useState({
    supportedSigns: 36,
    totalSamples: 1440,
    modelAccuracy: '71.8%',
    totalSessions: 0
  });
  const [history, setHistory] = useState([]);
  const [sentence, setSentence] = useState('');

  const webcam = useWebcam();
  const recognition = useRecognition(webcam.isStreaming, webcam.captureFrameBase64, 'live');

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [modelRes, datasetRes, historyRes] = await Promise.all([
          getModelStatus(),
          getDatasetStats(),
          getHistory(10)
        ]);

        const numSigns = modelRes.num_classes || 36;
        const samples = datasetRes.total_samples || 1440;
        const testAcc = modelRes.metadata?.test_accuracy ? `${(modelRes.metadata.test_accuracy * 100).toFixed(1)}%` : '71.8%';
        const histData = Array.isArray(historyRes) ? historyRes : [];

        setStats({
          supportedSigns: numSigns,
          totalSamples: samples,
          modelAccuracy: testAcc,
          totalSessions: histData.length
        });
        setHistory(histData);
      } catch (err) {
        console.warn("Error loading dashboard data:", err);
      }
    }
    loadDashboardData();
  }, []);

  return (
    <PageContainer>
      {/* Hero Section */}
      <div className="glass-panel rounded-3xl p-8 relative overflow-hidden bg-gradient-to-r from-blue-950/60 via-slate-900/80 to-purple-950/60 border-blue-500/20">
        <div className="relative z-10 space-y-4 max-w-2xl">
          <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-300 inline-flex items-center space-x-1.5">
            <Sparkles size={14} />
            <span>AI Computer Vision Accessibility</span>
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Bridging Communication Through <span className="gradient-text">AI</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            DeepSign uses deep learning and MediaPipe hand tracking to recognize sign language gestures from a live camera or video, converting signs into real-time text and speech.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/live"
              className="px-5 py-3 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/25 flex items-center space-x-2 transition transform active:scale-95"
            >
              <Camera size={18} />
              <span>Start Recognition</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/learn"
              className="px-5 py-3 bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700/80 flex items-center space-x-2 transition"
            >
              <BookOpen size={18} />
              <span>Explore Sign Library</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Supported Signs"
          value={stats.supportedSigns}
          subtitle="A-Z Alphabet + Core Vocabulary"
          icon={Cpu}
          color="violet"
        />
        <StatCard
          title="Trained Samples"
          value={stats.totalSamples}
          subtitle="21 Hand Landmarks Normalized"
          icon={Database}
          color="blue"
        />
        <StatCard
          title="Test Accuracy"
          value={stats.modelAccuracy}
          subtitle="Dense Neural Network Classifier"
          icon={Activity}
          color="emerald"
        />
        <StatCard
          title="Logged History"
          value={stats.totalSessions}
          subtitle="Stored in SQLite DB"
          icon={History}
          color="amber"
        />
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live Webcam Container */}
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

        {/* Right Column: Live Prediction Card */}
        <div className="lg:col-span-1">
          <PredictionCard
            prediction={recognition.currentPrediction}
            onAppendWord={(sign) => setSentence(prev => prev ? `${prev} ${sign}` : sign)}
          />
        </div>
      </div>

      {/* Recent Activity Ticker */}
      <RecentActivity history={history} />
    </PageContainer>
  );
}
