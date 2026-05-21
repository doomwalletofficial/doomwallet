import React from 'react';
import { Mail, MessageSquare } from 'lucide-react';

const Contact: React.FC = () => {
  return (
    <section id="contact" className="py-16 md:py-24 bg-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Get in <span className="text-red-500">Touch</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Have questions or need assistance? Our support team is here to help you 24/7.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-700 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 -mt-16 -mr-16 w-32 h-32 bg-red-500/10 rounded-full blur-xl"></div>
            <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-32 h-32 bg-red-500/10 rounded-full blur-xl"></div>

            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Contact Methods */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white mb-6">Contact Information</h3>
                
                <div className="transform hover:scale-105 transition-transform duration-200">
                  <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 backdrop-blur-sm">
                    <div className="flex items-start">
                      <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mr-4">
                        <Mail className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <h4 className="text-lg font-medium text-white mb-1">Email Support</h4>
                        <p className="text-gray-400">doomstudiosofficial@gmail.com</p>
                        <p className="text-sm text-gray-500 mt-1">24/7 response time</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="transform hover:scale-105 transition-transform duration-200">
                  <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 backdrop-blur-sm">
                    <div className="flex items-start">
                      <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mr-4">
                        <MessageSquare className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <h4 className="text-lg font-medium text-white mb-1">Live Chat</h4>
                        <p className="text-gray-400">Available 24/7, Click the button in the bottom right corner.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Support Information */}
              <div className="flex flex-col h-full">
                <h3 className="text-2xl font-bold text-white mb-6">Support Hours</h3>
                <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 backdrop-blur-sm flex-1">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <MessageSquare className="w-6 h-6 text-red-500" />
                    </div>
                    <h4 className="text-lg font-medium text-white mb-3">24/7 Support</h4>
                    <p className="text-gray-400 leading-relaxed mb-4">
                      Our support team is available around the clock to assist you with any questions or issues.
                    </p>
                    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                      <p className="text-sm text-gray-400 mb-2">
                        Response Time:
                      </p>
                      <p className="text-white font-medium">
                        Usually within 2-4 hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-8 pt-8 border-t border-slate-700">
              <div className="text-center text-gray-400">
                <p className="max-w-2xl mx-auto">
                  For the fastest response, we recommend using the live chat feature.
                  Our support team is available in multiple languages to assist you with any questions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;