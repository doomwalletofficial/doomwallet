import React, { useState } from 'react';
import { CreditCard, Check, Clock, Crown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PaymentModal from './PaymentModal';

const PRICING_TIERS = [
  {
    name: 'Beginner',
    price: '$9.99',
    interval: 'month',
    description: 'Perfect for getting started',
    features: [
      '5 Free Virtual Cards',
      'Basic support',
      'Standard analytics',
      'Manual card creation',
      '3DS Code Support'
    ],
    level: 1
  },
  {
    name: 'Premium',
    defaultPrice: '$39.99',
    upgradeFromBasic: '$20.00',
    upgradeFromBeginner: '$30.00',
    interval: 'month',
    description: 'For power users',
    features: [
      '50 Free Virtual Cards ',
      '24/7 priority support',
      'Instant card creation',
      'Custom card limits',
      '3DS Code Support',
      'Auto-buy features'
    ],
    highlighted: true,
    level: 3
  },
  {
    name: 'Basic',
    price: '$19.99',
    upgradeFromBeginner: '$10.00',
    interval: 'month',
    description: 'Best for active gamers',
    features: [
      '30 Free Virtual Cards',
      'Priority support',
      'Instant card creation',
      'Auto-buy features',
      '3DS Code Support'
    ],
    level: 2
  }
];

const getTierLevel = (tierName: string): number => {
  const tier = PRICING_TIERS.find(t => t.name.toLowerCase() === tierName.toLowerCase());
  return tier?.level || 0;
};

const Pricing: React.FC = () => {
  const { user, userData } = useAuth();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPlanPrice, setSelectedPlanPrice] = useState<string>('');
  const [selectedPlan, setSelectedPlan] = useState<string>('');

  const handlePurchase = (price: string, planType: string) => {
    setSelectedPlanPrice(price);
    setSelectedPlan(planType.toLowerCase());
    setIsPaymentModalOpen(true);
  };

  const getButtonConfig = (tier: typeof PRICING_TIERS[0]) => {
    if (!user) {
      return {
        text: 'Get Started',
        href: '#signup',
        action: undefined,
        price: tier.name === 'Premium' ? tier.defaultPrice : tier.price,
        status: null
      };
    }

    const currentTier = userData?.subscriptionType?.toLowerCase();
    const currentLevel = currentTier ? getTierLevel(currentTier) : 0;
    const targetLevel = tier.level;
    const isCurrentTier = tier.name.toLowerCase() === currentTier;
    const isPending = userData?.subscriptionPending;
    const isSubscribed = userData?.isSubscribed;
    const isLifetime = currentTier === 'lifetime';
    const endDate = userData?.subscriptionEndDate ? new Date(userData.subscriptionEndDate) : null;
    const daysRemaining = endDate ? Math.ceil((endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;

    if (isLifetime) {
      return {
        text: 'My Wallet',
        href: '#wallet',
        action: undefined,
        price: tier.name === 'Premium' ? tier.defaultPrice : tier.price,
        status: 'lifetime',
        daysRemaining
      };
    }

    if (isPending) {
      return {
        text: 'Pending Approval',
        href: undefined,
        action: undefined,
        price: tier.name === 'Premium' ? tier.defaultPrice : tier.price,
        status: 'pending',
        daysRemaining
      };
    }

    if (isSubscribed) {
      if (isCurrentTier) {
        return {
          text: 'Current Plan',
          href: '#wallet',
          action: undefined,
          price: tier.name === 'Premium' ? tier.defaultPrice : tier.price,
          status: 'active',
          daysRemaining
        };
      }

      if (currentTier) {
        const upgradePrice = currentTier === 'beginner' 
          ? (tier.name === 'Basic' ? tier.upgradeFromBeginner : tier.upgradeFromBeginner)
          : (currentTier === 'basic' && tier.name === 'Premium' ? tier.upgradeFromBasic : null);
        
        const isUpgrade = targetLevel > currentLevel;
        
        if (!isUpgrade) {
          return {
            text: 'My Wallet',
            href: '#wallet',
            action: undefined,
            price: upgradePrice || tier.price,
            status: 'locked',
            daysRemaining
          };
        }

        return {
          text: 'Upgrade Plan',
          href: undefined,
          action: () => handlePurchase(upgradePrice || tier.price, tier.name),
          price: upgradePrice || tier.price,
          status: null,
          daysRemaining
        };
      }
    }

    return {
      text: 'Subscribe Now',
      href: undefined,
      action: () => handlePurchase(tier.name === 'Premium' ? tier.defaultPrice : tier.price, tier.name),
      price: tier.name === 'Premium' ? tier.defaultPrice : tier.price,
      status: null,
      daysRemaining
    };
  };

  return (
    <section id="pricing" className="py-16 md:py-24 bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Simple, <span className="text-red-500">Transparent</span> Pricing
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Choose the plan that best fits your gaming needs with our flexible monthly subscriptions.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-16">
          <Clock className="text-red-500" size={20} />
          <p className="text-gray-400">Working Hours: 2:30 AM - 6:30 PM UTC</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {PRICING_TIERS.map((tier, index) => {
            const buttonConfig = getButtonConfig(tier);

            return (
              <div
                key={index}
                className={`relative ${
                  tier.highlighted 
                    ? 'md:-mt-8 md:mb-8 z-10 transform transition-transform hover:scale-105'
                    : 'transform transition-transform hover:scale-102'
                }`}
              >
                <div className={`bg-slate-800 rounded-xl p-8 border ${
                  tier.highlighted 
                    ? 'border-red-500 shadow-lg shadow-red-500/20' 
                    : 'border-slate-700'
                }`}>
                  {tier.highlighted && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-red-500 text-white text-sm font-bold px-4 py-1 rounded-full">
                        Most Popular
                      </span>
                    </div>
                  
                  )}

                  <div className="flex items-center justify-center mb-6">
                    <CreditCard className={`w-12 h-12 ${tier.highlighted ? 'text-red-500' : 'text-gray-400'}`} />
                  </div>

                  <h3 className="text-2xl font-bold text-white text-center mb-2">
                    {tier.name}
                  </h3>
                  <p className="text-gray-400 text-center mb-6">
                    {tier.description}
                  </p>

                  <div className="text-center mb-8">
                    <span className="text-4xl font-bold text-white">
                      {buttonConfig.price}
                    </span>
                    {tier.interval && (
                      <span className="text-gray-400 ml-2">/ {tier.interval}</span>
                    )}
                    {buttonConfig.status && (
                      <div className="mt-2 flex items-center justify-center gap-2 text-sm">
                        {buttonConfig.status === 'active' && (
                          <div className="text-green-500">
                            <span className="flex items-center gap-1">
                              <Check size={14} />
                              Active Plan
                              {buttonConfig.daysRemaining && (
                                <span className="text-gray-400 ml-1">
                                  ({buttonConfig.daysRemaining} days left)
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                        {buttonConfig.status === 'pending' && (
                          <span className="text-yellow-500">Pending Approval</span>
                        )}
                        {buttonConfig.status === 'lifetime' && (
                          <span className="text-purple-500 flex items-center gap-1">
                            <Crown size={14} />
                            Lifetime Member
                          </span>
                        )}
                        {buttonConfig.status === 'locked' && (
                          <span className="text-gray-500">Current Plan is Higher Tier</span>
                        )}
                      </div>
                    )}
                  </div>

                  <ul className="space-y-4 mb-8">
                    {tier.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center text-gray-300">
                        <Check className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {buttonConfig.href ? (
                    <a
                      href={buttonConfig.href}
                      className={`w-full py-3 px-6 rounded-lg font-bold transition-colors duration-200 flex items-center justify-center ${
                        tier.highlighted
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-slate-700 hover:bg-slate-600 text-white'
                      } ${buttonConfig.status === 'pending' || buttonConfig.status === 'lifetime' || buttonConfig.status === 'locked' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {buttonConfig.text}
                    </a>
                  ) : (
                    <button
                      onClick={buttonConfig.action}
                      disabled={buttonConfig.status === 'pending' || buttonConfig.status === 'lifetime' || buttonConfig.status === 'locked'}
                      className={`w-full py-3 px-6 rounded-lg font-bold transition-colors duration-200 flex items-center justify-center ${
                        tier.highlighted
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-slate-700 hover:bg-slate-600 text-white'
                      } ${buttonConfig.status === 'pending' || buttonConfig.status === 'lifetime' || buttonConfig.status === 'locked' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {buttonConfig.text}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-16 max-w-3xl mx-auto text-center">
          <p className="text-gray-400">
            All prices are in USD. Monthly subscription with automatic renewal.
            Cancel anytime. Upgrade your plan as needed.
          </p>
        </div>
      </div>

      <PaymentModal 
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setSelectedPlan('');
          setSelectedPlanPrice('');
        }}
        planPrice={selectedPlanPrice}
        planType={selectedPlan}
      />
    </section>
  );
};

export default Pricing;