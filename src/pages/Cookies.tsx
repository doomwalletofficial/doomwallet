import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Cookies: React.FC = () => {
  return (
    <div className="py-32 md:py-24 bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-gray-400 hover:text-white mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-8">
            Cookie Policy
          </h1>

          <div className="prose prose-invert max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">1. What Are Cookies?</h2>
              <p className="text-gray-400 mb-4">
                Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Remembering your preferences</li>
                <li>Keeping you signed in</li>
                <li>Understanding how you use our service</li>
                <li>Improving our website functionality</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">2. Types of Cookies We Use</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Essential Cookies</h3>
                  <p className="text-gray-400">
                    Required for the website to function properly. These cannot be disabled.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Functional Cookies</h3>
                  <p className="text-gray-400">
                    Remember your preferences and settings.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Analytics Cookies</h3>
                  <p className="text-gray-400">
                    Help us understand how visitors use our website.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Marketing Cookies</h3>
                  <p className="text-gray-400">
                    Used to deliver relevant advertisements and track their effectiveness.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">3. Managing Cookies</h2>
              <p className="text-gray-400 mb-4">
                You can control cookies through your browser settings. However, disabling certain cookies may limit your ability to use some features of our service.
              </p>
              <p className="text-gray-400 mb-4">
                Common browser cookie settings:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Chrome: Settings → Privacy and Security → Cookies</li>
                <li>Firefox: Options → Privacy & Security → Cookies</li>
                <li>Safari: Preferences → Privacy → Cookies</li>
                <li>Edge: Settings → Privacy & Security → Cookies</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">4. Third-Party Cookies</h2>
              <p className="text-gray-400 mb-4">
                Some cookies are placed by third-party services that appear on our pages. We use these services to:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Analyze site traffic</li>
                <li>Process payments</li>
                <li>Provide customer support</li>
                <li>Display relevant advertisements</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">5. Cookie Duration</h2>
              <p className="text-gray-400 mb-4">
                Cookies on our site may be:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li>Session Cookies: Deleted when you close your browser</li>
                <li>Persistent Cookies: Remain for a set period</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Updates to Cookie Policy</h2>
              <p className="text-gray-400 mb-4">
                We may update this Cookie Policy from time to time. Any changes will be posted on this page.
              </p>
              <p className="text-gray-400">
                For questions about our Cookie Policy, please contact us at doomstudiosofficial@gmail.com
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cookies;