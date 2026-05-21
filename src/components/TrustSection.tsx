import React from 'react';
import { PARTNERS, TRUST_INDICATORS } from '../constants';

const TrustSection: React.FC = () => {
  return (
    <section className="py-16 md:py-24 bg-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Trusted by Gamers <span className="text-red-500">Worldwide</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Join thousands of gamers who are already saving on their favorite digital content.
          </p>
        </div>

        {/* Trust Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {TRUST_INDICATORS.map((indicator, index) => (
            <div 
              key={index}
              className="bg-slate-900/60 rounded-lg p-6 border border-slate-700 text-center"
            >
              <h3 className="text-3xl md:text-4xl font-bold text-red-500 mb-2">
                {indicator.value}
              </h3>
              <p className="text-white font-bold mb-1">{indicator.title}</p>
              <p className="text-gray-400 text-sm">{indicator.description}</p>
            </div>
          ))}
        </div>

        {/* Security Certifications */}
        <div className="bg-slate-900/60 rounded-lg p-8 border border-slate-700 mb-16">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-white mb-2">Security Certifications</h3>
            <p className="text-gray-400">Your funds are protected by industry-leading security standards</p>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              <span className="text-white font-medium">Secured Database</span>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              <span className="text-white font-medium">Google Auth </span>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              <span className="text-white font-medium">GDPR Compliant</span>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              <span className="text-white font-medium">256-bit Encryption</span>
            </div>
          </div>
        </div>

        {/* Partners */}
        <div className="text-center">
          <h3 className="text-xl font-bold text-white mb-6">Compatible With Your Favorite Platforms</h3>
          <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-6">
            {PARTNERS.map((partner, index) => (
              <div key={index} className="text-gray-400 hover:text-white transition-colors duration-200">
                <span className="text-lg font-medium">{partner}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;