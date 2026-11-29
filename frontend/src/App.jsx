import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

// Import Pages
import { Dashboard } from './pages/Dashboard';
import { LiveRecognition } from './pages/LiveRecognition';
import { Alphabet } from './pages/Alphabet';
import { WordRecognition } from './pages/WordRecognition';
import { SentenceBuilderPage } from './pages/SentenceBuilderPage';
import { VideoRecognition } from './pages/VideoRecognition';
import { LearnSigns } from './pages/LearnSigns';
import { History } from './pages/History';
import { About } from './pages/About';
import { Settings } from './pages/Settings';

const PAGE_TITLES = {
  '/': 'Dashboard Overview',
  '/live': 'Real-Time Sign Recognition',
  '/alphabet': 'Alphabet Recognition (A–Z)',
  '/word': 'Word Recognition',
  '/sentence': 'Sentence Composition & Text-to-Speech Studio',
  '/video': 'Video File Sign Recognition',
  '/learn': 'Learn & Gesture Practice Studio',
  '/history': 'Recognition History Audit Log',
  '/about': 'About Academic Project',
  '/settings': 'System Settings & Training',
};

function AppContent() {
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const title = PAGE_TITLES[location.pathname] || 'DeepSign Application';

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-w-0">
        <Header title={title} onToggleMobileMenu={() => setIsMobileOpen(prev => !prev)} />
        <main className="flex-1 pb-12">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/live" element={<LiveRecognition />} />
            <Route path="/alphabet" element={<Alphabet />} />
            <Route path="/word" element={<WordRecognition />} />
            <Route path="/sentence" element={<SentenceBuilderPage />} />
            <Route path="/video" element={<VideoRecognition />} />
            <Route path="/learn" element={<LearnSigns />} />
            <Route path="/history" element={<History />} />
            <Route path="/about" element={<About />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
