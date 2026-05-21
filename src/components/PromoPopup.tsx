import React, { useState, useEffect } from 'react';
import { X, Tag, ArrowRight, Copy, Check } from 'lucide-react';
import Modal from './ui/Modal';

const PromoPopup: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const hasSeenPromo = localStorage.getItem('hasSeenPromo');
    if (!hasSeenPromo) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('hasSeenPromo', 'true');
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText('DOOMWALLET20');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-red-500/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-red-500/10 rounded-full blur-xl"></div>

        <div className="relative">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-lg">
                <Tag className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Special Offer!</h3>
                <p className="text-gray-400">Limited time discount</p>
              </div>
            </div>
            <button onClick={handleClose} className="text-gray-400 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                Save 20% 
              </div>
              <p className="text-gray-400 mb-4">
                Use code
              </p>
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className="bg-red-500/10 text-red-500 font-mono text-xl font-bold py-3 px-6 rounded-lg">
                  DOOMWALLET20
                </div>
                <button
                  onClick={copyCode}
                  className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                  title="Copy code"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-green-500" />
                  ) : (
                    <Copy className="w-5 h-5 text-gray-400 hover:text-white" />
                  )}
                </button>
              </div>
              <p className="text-sm text-gray-400">
                Valid on all subscription plans*
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg transition-colors"
            >
              Maybe Later
            </button>
            <a
              href="#pricing"
              onClick={handleClose}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              View Plans <ArrowRight size={18} />
            </a>
          </div>

          <p className="text-xs text-gray-500 mt-4 text-center">
            *Discount not applicable on lifetime subscription or wallet top-ups
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default PromoPopup;