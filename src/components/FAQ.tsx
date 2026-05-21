import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: 'How does DoomWallet ensure the security of my funds?',
    answer: 'DoomWallet employs military-grade encryption, multi-factor authentication, and regular security audits to protect your funds. We also maintain insurance coverage for digital assets and follow strict regulatory compliance standards.'
  },
  {
    question: 'What payment methods are supported for deposits?',
    answer: 'We only support cryptocurrency and PayPal payments at the moment for fluidity and instant transfers.'
  },
  {
    question: 'How do I get the best regional pricing advantages?',
    answer: 'DoomWallet automatically converts your funds to Turkish Lira at the best available rates. When making purchases, you\'ll automatically access Turkish regional pricing, typically saving 50-70% compared to international prices.'
  },
  {
    question: 'Is DoomWallet legal and compliant?',
    answer: 'Yes, DoomWallet operates in full compliance with Turkish and international regulations. We maintain all necessary licenses and follow strict KYC/AML procedures to ensure legal operation.'
  },
  {
    question: 'What happens if I need help or support?',
    answer: 'Our support team is available 24/7 through multiple channels including live chat, email, and Discord. Premium users get priority support with guaranteed response times.'
  },
  {
    question: 'Can I use DoomWallet for services other than gaming?',
    answer: 'While DoomWallet is optimized for gaming purchases, you can use it for any digital service that accepts Turkish Lira (TRY) as payment. This includes streaming services, software subscriptions, and more.'
  },
  {
    question: 'How to get lifetime subscription?',
    answer: 'After purchasing any monthly plan, you can upgrade to lifetime subscription for just $60. When you upgrade to lifetime, you automatically receive all premium perks regardless of your current subscription level. The lifetime plan is valid for 5 years.'
  },
  {
    question: 'What is the Lifetime Plus plan?',
    answer: 'The Lifetime Plus plan costs $60 and can be purchased via Telegram from our agents. It gives you a 5-year extension to your lifetime plan. With Lifetime Plus, you get: 1. Other country cards (India Free, other countries paid), 2. Premium 3DS Turkey card, 3. Autobuy features to buy cards as they come into stock, 4. Priority support and order completion, 5. 5-year extension to your lifetime plan.'
  }
];

const FAQ: React.FC = () => {
  const [openItem, setOpenItem] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 md:py-24 bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Frequently Asked <span className="text-red-500">Questions</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Everything you need to know about DoomWallet and regional pricing advantages.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="space-y-4">
            {FAQ_ITEMS.map((item, index) => (
              <div
                key={index}
                className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden"
              >
                <button
                  className="w-full px-6 py-4 text-left flex items-center justify-between focus:outline-none"
                  onClick={() => setOpenItem(openItem === index ? null : index)}
                >
                  <span className="text-lg font-medium text-white">{item.question}</span>
                  {openItem === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                {openItem === index && (
                  <div className="px-6 pb-4">
                    <p className="text-gray-400">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-400 mb-6">
              Still have questions? We're here to help!
            </p>
            <a
              href="#contact"
              className="inline-flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;