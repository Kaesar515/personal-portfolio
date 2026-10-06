/**
 * Created by Ali Ajib - https://aliajib.com
 * Licensed under CC BY-NC-SA 4.0. If you reuse or modify this project, please keep this notice.
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './components/home/HomePage';
import ProjectDetailPage from './components/projects/ProjectDetailPage';
import NetworkBackground from './components/layout/background/InteractiveNetwork';
import ImpressumPage from './components/legal/ImpressumPage';
import PrivacyPage from './components/legal/PrivacyPage';
import QuickContactPage from './components/contact/QuickContactPage';
import './App.css';

// Component to handle scrolling to top OR hash on route change
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1));
      if (element) {
        element.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      } else {
        window.scrollTo(0, 0);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
};

function AppContent() {
  const location = useLocation();

  useEffect(() => {
    const titles = { '/impressum': 'Impressum', '/privacy': 'Datenschutzerklärung', '/quick-contact': 'Quick Contact' };
    document.title = titles[location.pathname] ? `${titles[location.pathname]} | Ali Ajib` : 'Ali Ajib';
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 z-0">
        <NetworkBackground />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow" key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/impressum" element={<ImpressumPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/quick-contact" element={<QuickContactPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="*" element={<div className="text-center py-20 text-white">Page not found!</div>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppContent />
    </Router>
  );
}

export default App;
