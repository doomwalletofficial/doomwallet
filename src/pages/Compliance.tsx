import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Compliance: React.FC = () => {
  return (
    <div className="py-32 md:py-24 bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-gray-400 hover:text-white mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-8">
            Compliance Policy
          </h1>

          <div className="prose prose-invert max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">1. Regulatory Compliance</h2>
              <p className="text-gray-400 mb-4">
                DoomWallet is committed to complying with all applicable laws and regulations, including:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Anti-Money Laundering (AML) regulations</li>
                <li>Data protection laws</li>
                <li>Financial services regulations</li>
                <li>Consumer protection laws</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">2. Transaction Monitoring</h2>
              <p className="text-gray-400 mb-4">
                We monitor transactions for:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Suspicious activity</li>
                <li>Unusual patterns</li>
                <li>High-risk transactions</li>
                <li>Compliance with transaction limits</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">3. Security Measures</h2>
              <p className="text-gray-400 mb-4">
                Our security framework includes:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Advanced encryption protocols</li>
                <li>Regular security audits</li>
                <li>Fraud prevention systems</li>
                <li>24/7 monitoring</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">4. Record Keeping</h2>
              <p className="text-gray-400 mb-4">
                We maintain records of:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Transaction history</li>
                <li>Account activities</li>
                <li>Security logs</li>
                <li>Compliance reports</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">5. Staff Training</h2>
              <p className="text-gray-400 mb-4">
                Our staff undergoes regular training on:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Compliance procedures</li>
                <li>Regulatory requirements</li>
                <li>Fraud detection</li>
                <li>Customer service excellence</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Contact Information</h2>
              <p className="text-gray-400">
                For compliance-related inquiries, please contact our compliance team at doomstudiosofficial@gmail.com
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Compliance;