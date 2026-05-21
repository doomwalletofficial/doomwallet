import React, { useState } from 'react';
import { ChevronDown, Wallet, Clock } from 'lucide-react';
import { LANGUAGES } from '../constants';

const Footer: React.FC = () => {
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);

  const handleLanguageChange = (lang: typeof LANGUAGES[0]) => {
    setSelectedLang(lang);
    setIsLangMenuOpen(false);
  };

  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Logo and About */}
          <div>
            <div className="flex items-center mb-4">
              <div className="h-8 w-8 mr-2 text-red-500">
                <Wallet size={32} className="fill-red-500 text-slate-900" />
              </div>
              <span className="font-bold text-xl tracking-tight">
                <span className="text-red-500">Doom</span>
                <span className="text-white">Wallet</span>
              </span>
            </div>
            <p className="text-gray-400 mb-4">
              The ultimate cryptocurrency wallet for gamers seeking regional pricing advantages.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#features" className="text-gray-400 hover:text-white transition-colors duration-200">
                  Features
                </a>
              </li>
              <li>
                <a href="#pricing" className="text-gray-400 hover:text-white transition-colors duration-200">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#faq" className="text-gray-400 hover:text-white transition-colors duration-200">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#contact" className="text-gray-400 hover:text-white transition-colors duration-200">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-bold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <a href="/terms" className="text-gray-400 hover:text-white transition-colors duration-200">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/privacy" className="text-gray-400 hover:text-white transition-colors duration-200">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/compliance" className="text-gray-400 hover:text-white transition-colors duration-200">
                  Compliance
                </a>
              </li>
              <li>
                <a href="/cookies" className="text-gray-400 hover:text-white transition-colors duration-200">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Contact and Language */}
          <div>
            <h3 className="text-white font-bold mb-4">Contact</h3>
            <p className="text-gray-400 mb-2">
              doomstudiosofficial@gmail.com
            </p>
            <div className="flex items-center gap-2 text-gray-400 mb-6">
              <Clock size={16} className="text-red-500" />
              <span>2:30 AM - 6:30 PM UTC</span>
            </div>

            {/* Language Selector */}
            <div className="relative">
              <button
                className="flex items-center justify-between w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-gray-300 hover:bg-slate-700 transition-colors duration-200"
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              >
                <span className="flex items-center">
                  <span className="mr-2">{selectedLang.flag}</span>
                  {selectedLang.name}
                </span>
                <ChevronDown size={16} />
              </button>
              {isLangMenuOpen && (
                <div className="absolute mt-2 w-full bg-slate-800 border border-slate-700 rounded-lg shadow-lg overflow-hidden z-10">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      className="flex items-center w-full px-4 py-2 text-gray-300 hover:bg-slate-700 transition-colors duration-200"
                      onClick={() => handleLanguageChange(lang)}
                    >
                      <span className="mr-2">{lang.flag}</span>
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Copyright and Disclaimer */}
        <div className="pt-8 mt-8 border-t border-slate-800">
          <div className="text-center text-gray-500 text-sm">
            <p className="mb-4">
              &copy; {new Date().getFullYear()} DoomWallet. All rights reserved.
            </p>
            <p>
              Cryptocurrency investments are subject to market risks. DoomWallet is not responsible for any losses incurred. 
              Regional pricing services are provided in compliance with local regulations.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;