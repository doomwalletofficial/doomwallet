import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Features from './components/Features';
import TrustSection from './components/TrustSection';
import Footer from './components/Footer';
import Pricing from './components/Pricing';
import Wallet from './components/Wallet';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import SignInModal from './components/SignInModal';
import SignUpModal from './components/SignUpModal';
import AdminDashboard from './components/AdminDashboard';

import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Compliance from './pages/Compliance';
import Cookies from './pages/Cookies';
import { useTheme } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';
import { Wallet as WalletIcon } from 'lucide-react';

// Global notification function
declare global {
  interface Window {
    addGlobalNotification?: (message: string, type: 'success' | 'info' | 'warning') => void;
  }
}

function App() {
  const { theme } = useTheme();
  const { userData, loading } = useAuth();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [globalNotifications, setGlobalNotifications] = useState<Array<{id: string, message: string, type: 'success' | 'info' | 'warning'}>>([]);

  // Global notification function
  useEffect(() => {
    window.addGlobalNotification = (message: string, type: 'success' | 'info' | 'warning' = 'info') => {
      const id = crypto.randomUUID();
      const notification = { id, message, type };
      setGlobalNotifications(prev => [...prev, notification]);
      
      // Auto remove after 5 seconds
      setTimeout(() => {
        setGlobalNotifications(prev => prev.filter(n => n.id !== id));
      }, 5000);
    };
    
    return () => {
      delete window.addGlobalNotification;
    };
  }, []);
  
  const removeGlobalNotification = (id: string) => {
    setGlobalNotifications(prev => prev.filter(n => n.id !== id));
  };
  
  useEffect(() => {
    document.title = 'DoomWallet - Gaming Gets Cheaper';
    document.documentElement.className = theme;

    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#signin') {
        setIsSignInOpen(true);
        setIsSignUpOpen(false);
      } else if (hash === '#signup') {
        setIsSignUpOpen(true);
        setIsSignInOpen(false);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 1800);

    const hideTimer = setTimeout(() => {
      setShowLoader(false);
    }, 2200);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [theme]);

  const closeModals = () => {
    setIsSignInOpen(false);
    setIsSignUpOpen(false);
    window.location.hash = '';
  };

  if (showLoader) {
    return (
      <div className={`fixed inset-0 bg-slate-900 flex items-center justify-center transition-all duration-400 ease-in-out ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
        <div className={`text-center transform transition-all duration-400 ${fadeOut ? 'scale-150 opacity-0' : 'scale-100 opacity-100'}`}>
          <div className="flex items-center justify-center mb-6">
            <WalletIcon className="w-16 h-16 text-red-500 animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">DoomWallet</h2>
          <p className="text-gray-400">Loading your gaming advantage...</p>
        </div>
      </div>
    );
  }

  const MainContent = () => (
    <>
      <Hero />
      <Features />
      <Pricing />
      <Wallet />
      <FAQ />
      <Contact />
      <TrustSection />
    </>
  );
  return (
    <Router>
      <Header />
        <main>
          <Routes>
            <Route path="/" element={userData?.isAdmin ? <AdminDashboard /> : <MainContent />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/compliance" element={<Compliance />} />
            <Route path="/cookies" element={<Cookies />} />
            <Route path="/privacy" element={<Privacy />} />
          </Routes>
        </main>
        <Footer />

        {/* Global Notifications */}
        {globalNotifications.length > 0 && (
          <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
            {globalNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 rounded-lg border shadow-lg animate-[slideDown_0.3s_ease-out] ${
                  notification.type === 'success' 
                    ? 'bg-green-500/10 border-green-500/20 text-green-500'
                    : notification.type === 'warning'
                    ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
                    : 'bg-blue-500/10 border-blue-500/20 text-blue-500'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2">
                    <p className="text-sm leading-relaxed">{notification.message}</p>
                  </div>
                  <button
                    onClick={() => removeGlobalNotification(notification.id)}
                    className="ml-2 text-gray-400 hover:text-white transition-colors flex-shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Floating Telegram Icon */}
        <a
          href="https://t.me/DoomWalletOfficial"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 left-6 z-50 bg-[#0088cc] hover:bg-[#006ba3] text-white p-4 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 hover:shadow-xl group"
          aria-label="Join our Telegram channel"
        >
          <svg 
            className="w-6 h-6" 
            viewBox="0 0 24 24" 
            fill="currentColor"
          >
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
          </svg>
          <div className="absolute left-full ml-3 top-1/2 transform -translate-y-1/2 bg-slate-900 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            Join our Telegram
            <div className="absolute right-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-slate-900"></div>
          </div>
        </a>

        <SignInModal 
          isOpen={isSignInOpen} 
          onClose={closeModals}
          onSignUpClick={() => {
            window.location.hash = 'signup';
          }}
        />
        <SignUpModal 
          isOpen={isSignUpOpen} 
          onClose={closeModals}
        />
    </Router>
  );
}

export default App;