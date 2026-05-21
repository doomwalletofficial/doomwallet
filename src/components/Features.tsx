import React from 'react';
import { Icon } from './ui/Icon';
import { FEATURES } from '../constants';
import { useAuth } from '../context/AuthContext';

const Features: React.FC = () => {
  const { user } = useAuth();

  return (
    <section id="features" className="py-16 md:py-24 bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Built for <span className="text-red-500">Gamers</span>, Not Banks
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            DoomWallet combines security with gaming-optimized features to help you access regional pricing advantages instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {FEATURES.map((feature, index) => (
            <div 
              key={index}
              className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-red-500/50 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mb-6 group-hover:bg-red-500/30 transition-colors duration-300">
                <Icon name={feature.icon} className="text-red-500" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-8 border border-slate-700">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0 md:mr-8">
              <h3 className="text-2xl font-bold text-white mb-2">
                Ready to Save on Gaming Purchases?
              </h3>
              <p className="text-gray-400">
                Start using DoomWallet today and access the best regional pricing.
              </p>
            </div>
            <a 
              href={user ? "#pricing" : "#signup"}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 whitespace-nowrap"
            >
              {user ? "View Plans" : "Get Started"}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;