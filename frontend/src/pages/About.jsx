import React from 'react';
import { Info, Cpu, Layers, Database, ShieldCheck, CheckCircle2, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';

export function About() {
  return (
    <PageContainer>
      {/* Title Header */}
      <div className="glass-panel rounded-3xl p-8 space-y-3 bg-gradient-to-r from-blue-950/60 via-slate-900 to-purple-950/60 border-blue-500/20">
        <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-300 rounded-full text-xs font-semibold uppercase tracking-wider">
          Academic Engineering Project Documentation
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          DeepSign: Deep Learning Based Sign Language Recognition and Communication System
        </h1>
        <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
          An end-to-end computer vision accessibility application designed for real-time sign language recognition, sentence construction, and text-to-speech synthesis using MediaPipe hand landmarks and TensorFlow neural networks.
        </p>
      </div>

      {/* Abstract & Problem Statement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
            <Info size={18} className="text-blue-400" />
            <span>Abstract</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Communication barriers between sign language users and non-signers create significant accessibility challenges. DeepSign investigates computer vision and deep learning techniques to track hand landmarks from video streams, classify trained sign gestures into text, and convert output into spoken audio via browser speech synthesis.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
            <AlertTriangle size={18} className="text-amber-400" />
            <span>Problem Statement</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Traditional human sign language interpretation is not always available in everyday settings. Existing assistive software often relies on heavy wearables or expensive commercial camera setups. DeepSign addresses this by providing a lightweight, browser-accessible solution using ordinary webcams and normalized 3D hand landmarks.
          </p>
        </div>
      </div>

      {/* Project Objectives */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>Core Engineering Objectives</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="font-bold text-blue-300 block">1. Computer Vision Pipeline</span>
            <p className="text-slate-400">Extract 21 hand landmarks (x, y, z) per hand in real-time using MediaPipe framework.</p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="font-bold text-blue-300 block">2. Feature Normalization</span>
            <p className="text-slate-400">Translate wrist origin to (0,0,0) and scale landmarks for translation and scale invariance.</p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="font-bold text-blue-300 block">3. Neural Network Classifier</span>
            <p className="text-slate-400">Train Dense Neural Network (DNN) classifier with Dropout and Batch Normalization.</p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="font-bold text-blue-300 block">4. Dynamic LSTM Support</span>
            <p className="text-slate-400">Extensible Recurrent Neural Network (LSTM) architecture for movement-dependent signs.</p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="font-bold text-blue-300 block">5. Text-to-Speech Synthesis</span>
            <p className="text-slate-400">Integrate browser Web SpeechSynthesis API for immediate spoken sentence output.</p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="font-bold text-blue-300 block">6. Persistence & Audit Log</span>
            <p className="text-slate-400">Log recognition results and metadata persistent in SQLite database.</p>
          </div>
        </div>
      </div>

      {/* System Architecture */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
          <Layers size={18} className="text-violet-400" />
          <span>System Architecture & Pipeline</span>
        </h3>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 font-mono text-xs text-slate-300 space-y-2 overflow-x-auto">
          <div className="text-blue-400 font-bold">[ Web Client / React + Vite ]</div>
          <div className="pl-4">│── Camera Capture (MediaDevices API) ── Base64 JPEG frame @ 5 FPS</div>
          <div className="pl-4">▼</div>
          <div className="text-violet-400 font-bold">[ FastAPI Backend Engine ]</div>
          <div className="pl-4">│── MediaPipe Tasks API (21 3D Landmarks x 2 hands = 126 coordinates)</div>
          <div className="pl-4">│── Preprocessing: Wrist Centering & Euclidean Scale Normalization</div>
          <div className="pl-4">│── TensorFlow DNN Model Inference + Rolling Window Majority Voting</div>
          <div className="pl-4">│── Confidence Thresholding (&gt; 0.60 threshold filter)</div>
          <div className="pl-4">▼</div>
          <div className="text-emerald-400 font-bold">[ Output Layer ]</div>
          <div className="pl-4">│── React Canvas Skeletal Overlay + Prediction Card</div>
          <div className="pl-4">│── Sentence Builder + Web SpeechSynthesis Audio</div>
          <div className="pl-4">└── SQLite History DB Log</div>
        </div>
      </div>

      {/* Limitations & Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-3 border-amber-500/20">
          <h3 className="font-bold text-amber-300 text-sm">System Limitations</h3>
          <ul className="list-disc list-inside text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <li>Recognition coverage is strictly bounded to trained vocabulary (36 classes MVP).</li>
            <li>Requires adequate ambient lighting and clear view of hands.</li>
            <li>Does not attempt continuous unrestricted natural language translation.</li>
          </ul>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-3 border-blue-500/20">
          <h3 className="font-bold text-blue-300 text-sm">Future Enhancements</h3>
          <ul className="list-disc list-inside text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <li>Expand dynamic gesture LSTM dataset for continuous sentence flow.</li>
            <li>Integrate full-body pose landmarks for facial expressions & signing body language.</li>
            <li>Deploy production PostgreSQL database & cloud inference endpoints.</li>
          </ul>
        </div>
      </div>
    </PageContainer>
  );
}
