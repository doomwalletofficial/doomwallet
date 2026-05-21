import React, { useState, useEffect } from 'react';
import { ChevronRight, CreditCard, Shield } from 'lucide-react';
import { HERO_TRANSLATIONS, LANGUAGES } from '../constants';
import { useAuth } from '../context/AuthContext';

const Hero: React.FC = () => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isVisible, setIsVisible] = useState(false);
  const { userData, user } = useAuth();
  const balance = userData?.balance || 0;
  const exchangeRate = 34;
  const usdAmount = (balance / exchangeRate).toFixed(2);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentLanguage(prev => {
        const currentIndex = LANGUAGES.findIndex(lang => lang.code === prev);
        const nextIndex = (currentIndex + 1) % LANGUAGES.length;
        return LANGUAGES[nextIndex].code;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center">
          <div className={`w-full lg:w-1/2 text-center lg:text-left mb-12 lg:mb-0 transition-all duration-700 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            <div className="inline-block mb-4 px-4 py-1 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
              <div className="flex items-center space-x-2">
                <Shield size={16} />
                <span className="text-sm font-medium">Secure Turkish Regional Pricing</span>
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Gaming Gets <span className="text-red-500">Cheaper</span> With DoomWallet
            </h1>
            
            <div className="h-20 relative mb-8 overflow-hidden">
              {LANGUAGES.map(lang => (
                <p 
                  key={lang.code}
                  className={`text-lg md:text-xl text-gray-300 absolute w-full transition-all duration-500 ${
                    currentLanguage === lang.code 
                      ? 'translate-y-0 opacity-100' 
                      : 'translate-y-8 opacity-0'
                  }`}
                >
                  <span className="mr-2">{lang.flag}</span>
                  {HERO_TRANSLATIONS[lang.code as keyof typeof HERO_TRANSLATIONS]}
                </p>
              ))}
            </div>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
              <a 
                href={user ? "#pricing" : "#signup"}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 shadow-lg shadow-red-600/20"
              >
                Get Started <ChevronRight size={18} />
              </a>
              <a 
                href="#features" 
                className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center"
              >
                Learn More
              </a>
            </div>
          </div>
          
          <div className={`w-full lg:w-1/2 transition-all duration-1000 delay-300 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            <div className="relative">
              <div className="absolute -inset-1 bg-red-500/20 rounded-2xl blur-xl"></div>
              <div className="relative bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 -mt-16 -mr-16 w-40 h-40 bg-red-500/10 rounded-full"></div>
                <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-40 h-40 bg-red-500/10 rounded-full"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white">DoomWallet</h3>
                      <p className="text-gray-400 text-sm">Your Gaming Advantage</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CreditCard className="text-red-500" size={24} />
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <div className="bg-slate-700 rounded-lg p-4 mb-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-gray-400 text-xs">Current Balance</p>
                          <p className="text-white text-2xl font-bold">₺{balance.toFixed(2)}</p>
                        </div>
                        <div className="bg-red-500/20 text-red-500 px-2 py-1 rounded text-xs font-medium">
                          = ${usdAmount}
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-400">
                        1 USD = {exchangeRate} TRY
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-700 rounded-lg p-3">
                        <p className="text-gray-400 text-xs mb-1">Discord Nitro</p>
                        <p className="text-white font-medium">$3.09 <span className="line-through text-xs text-gray-500">$9.99</span></p>
                        <p className="text-green-500 text-xs">Save 69%</p>
                      </div>
                      <div className="bg-slate-700 rounded-lg p-3">
                        <p className="text-gray-400 text-xs mb-1">Netflix Premium</p>
                        <p className="text-white font-medium">$3.23 <span className="line-through text-xs text-gray-500">$19.99</span></p>
                        <p className="text-green-500 text-xs">Save 84%</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-red-600 text-white rounded-lg py-2 px-4 text-center font-medium animate-pulse">
                    Save up to 70% on Gaming Purchases
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;