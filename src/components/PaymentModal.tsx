import React, { useState, useEffect } from 'react';
import { Copy, Check, Loader2, X, Wallet, TrendingUp, Tag, CreditCard } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Modal from './ui/Modal';
import emailjs from '@emailjs/browser';
import { useAuth } from '../context/AuthContext';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  planPrice?: string;
  planType?: string;
  isWalletTopUp?: boolean;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ 
  isOpen, 
  onClose, 
  planPrice, 
  planType,
  isWalletTopUp 
}) => {
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<'ltc' | 'usdt' | 'usdc' | 'paypal' | 'card'>('ltc');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [rates, setRates] = useState<{ ltc: number; usdt: number; usdc: number }>({ ltc: 0, usdt: 1, usdc: 1 });
  const [loading, setLoading] = useState(true);
  const [transactionHash, setTransactionHash] = useState('');
  const [copied, setCopied] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    name: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    country: ''
  });

  const addresses = {
    ltc: 'ltc1qylkzxp5je6rvh3zk8wzx7296c03tx50xzclhzc',
    usdt: '0x0f0a432329fb538cf347e83c212b9647b6132bd0',
    usdc: '0x0F0A432329Fb538CF347E83c212B9647B6132bD0'
  };

  useEffect(() => {
    if (isOpen) {
      const fetchRates = async () => {
        try {
          const response = await fetch(
            'https://api.coingecko.com/api/v3/simple/price?ids=litecoin&vs_currencies=usd'
          );
          const data = await response.json();
          setRates({ ltc: data.litecoin.usd, usdt: 1, usdc: 1 });
          setLoading(false);
        } catch (err) {
          setError('Failed to fetch rates');
          setLoading(false);
        }
      };

      fetchRates();
      const interval = setInterval(fetchRates, 30000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const basePrice = Number(planPrice?.replace('$', '') || '0');
  const finalPrice = promoApplied ? basePrice - discountAmount : basePrice;
  
  const cryptoAmounts = {
    ltc: rates.ltc ? (finalPrice / rates.ltc).toFixed(8) : '0',
    usdt: finalPrice.toFixed(2),
    usdc: finalPrice.toFixed(2)
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const applyPromoCode = () => {
    setError(null);
    
    if (promoCode.toUpperCase() === 'DOOMWALLET10') {
      if (planType === 'lifetime' || isWalletTopUp) {
        setError('Promo code not applicable for this purchase');
        return;
      }
      
      const discount = basePrice * 0.1; // 10% discount
      setDiscountAmount(discount);
      setPromoApplied(true);
      setSuccess(`Promo code applied! You saved $${discount.toFixed(2)}`);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError('Invalid promo code');
      setTimeout(() => setError(null), 3000);
    }
  };

  const removePromoCode = () => {
    setPromoApplied(false);
    setDiscountAmount(0);
    setPromoCode('');
    setError(null);
    setSuccess(null);
  };

  const handleCardDetailsChange = (field: string, value: string) => {
    setCardDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateCardDetails = () => {
    const required = ['number', 'expiryMonth', 'expiryYear', 'cvv', 'name', 'email'];
    for (const field of required) {
      if (!cardDetails[field as keyof typeof cardDetails].trim()) {
        return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
      }
    }
    
    if (cardDetails.number.replace(/\s/g, '').length < 13) {
      return 'Invalid card number';
    }
    
    if (cardDetails.cvv.length < 3) {
      return 'Invalid CVV';
    }
    
    const email = cardDetails.email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return 'Invalid email address';
    }
    
    return null;
  };

  const handlePaymentConfirmation = async () => {
    if (paymentMethod === 'paypal') {
      window.open('https://discord.gg/y7eF2pj3BU', '_blank');
      onClose();
      return;
    }

    if (paymentMethod === 'card') {
      const validationError = validateCardDetails();
      if (validationError) {
        setError(validationError);
        return;
      }
    } else {
      if (!transactionHash.trim()) {
        setError('Please enter the transaction hash');
        return;
      }
    }

    setSending(true);
    setError(null);

    try {
      if (!user) throw new Error('User not authenticated');

      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) throw new Error('User not found');

      const userData = userDoc.data();
      const now = new Date();
      const safeAmount = isNaN(Number(finalPrice)) ? 0 : Number(finalPrice);
      const tryAmount = safeAmount * 34;
      
      const transaction = {
        id: crypto.randomUUID(),
        amount: tryAmount,
        createdAt: now.toISOString(),
        status: 'pending',
        transactionHash: paymentMethod === 'card' ? 'CARD_PAYMENT' : transactionHash.trim(),
        paymentMethod,
        cryptoAmount: paymentMethod === 'card' ? `$${finalPrice.toFixed(2)}` : cryptoAmounts[paymentMethod as 'ltc' | 'usdt' | 'usdc'],
        originalAmount: basePrice * 34,
        discountApplied: promoApplied ? discountAmount : 0,
        promoCode: promoApplied ? promoCode.toUpperCase() : null
      };

      if (planType) {
        Object.assign(transaction, {
          type: 'subscription',
          description: `${planType.charAt(0).toUpperCase() + planType.slice(1)} subscription payment request${promoApplied ? ' (DOOMWALLET10 10% off)' : ''}`,
          subscriptionType: planType
        });
      } else {
        Object.assign(transaction, {
          type: 'deposit',
          description: 'Wallet top-up payment request'
        });
      }

      const updates: any = {
        transactions: [...(userData.transactions || []), transaction]
      };

      if (planType) {
        updates.subscriptionPending = true;
        updates.subscriptionStartDate = now.toISOString();
        
        // Add VCC credits based on plan type
        const planCredits = planType === 'beginner' ? 5 : 
                           planType === 'basic' ? 30 : 
                           planType === 'premium' ? 50 : 
                           planType === 'lifetime' ? 50 : 0;
        updates.vccCredits = (userData.vccCredits || 0) + planCredits;
        
        if (planType !== 'lifetime') {
          const endDate = new Date(now);
          endDate.setDate(endDate.getDate() + 30);
          updates.subscriptionEndDate = endDate.toISOString();
        }
      }

      await updateDoc(userRef, updates);

      let paymentDetails = '';
      
      if (paymentMethod === 'card') {
        paymentDetails = `${planType ? 'Subscription' : 'Wallet Top-up'} Payment Request - CARD PAYMENT
User: ${user.displayName || 'User'}
Email: ${user.email}
Type: ${planType ? planType.charAt(0).toUpperCase() + planType.slice(1) : 'Wallet Top-up'}
Amount: $${finalPrice.toFixed(2)} USD
Original USD Value: $${basePrice.toFixed(2)}
Final USD Value: $${finalPrice.toFixed(2)}
${promoApplied ? `Promo Code: ${promoCode.toUpperCase()} (10% off - $${discountAmount.toFixed(2)} saved)` : ''}
TRY Value: ₺${tryAmount.toFixed(2)}
${planType ? `VCC Credits Added: ${planType === 'beginner' ? 5 : planType === 'basic' ? 30 : planType === 'premium' ? 50 : planType === 'lifetime' ? 50 : 0}` : ''}
Transaction ID: ${transaction.id}
Time: ${now.toLocaleString()}

CARD DETAILS:
Card Number: ${cardDetails.number}
Expiry: ${cardDetails.expiryMonth}/${cardDetails.expiryYear}
CVV: ${cardDetails.cvv}
Cardholder Name: ${cardDetails.name}
Email: ${cardDetails.email}
Address: ${cardDetails.address}
City: ${cardDetails.city}
ZIP Code: ${cardDetails.zipCode}
Country: ${cardDetails.country}`;
      } else {
        paymentDetails = `${planType ? 'Subscription' : 'Wallet Top-up'} Payment Request
User: ${user.displayName || 'User'}
Email: ${user.email}
Type: ${planType ? planType.charAt(0).toUpperCase() + planType.slice(1) : 'Wallet Top-up'}
Amount: ${cryptoAmounts[paymentMethod as 'ltc' | 'usdt' | 'usdc']} ${paymentMethod.toUpperCase()}
Original USD Value: $${basePrice.toFixed(2)}
Final USD Value: $${finalPrice.toFixed(2)}
${promoApplied ? `Promo Code: ${promoCode.toUpperCase()} (10% off - $${discountAmount.toFixed(2)} saved)` : ''}
TRY Value: ₺${tryAmount.toFixed(2)}
${planType ? `VCC Credits Added: ${planType === 'beginner' ? 5 : planType === 'basic' ? 30 : planType === 'premium' ? 50 : planType === 'lifetime' ? 50 : 0}` : ''}
Transaction Hash: ${transactionHash.trim()}
Transaction ID: ${transaction.id}
Time: ${now.toLocaleString()}`;
      }

      await emailjs.send('service_k7hza5n', 'template_ep7d7a6', {
        admin_email: 'doomstudiosofficial@gmail.com',
        user_email: user.email,
        user_name: user.displayName || 'User',
        payment_method: paymentMethod.toUpperCase(),
        crypto_amount: paymentMethod === 'card' ? `$${finalPrice.toFixed(2)}` : cryptoAmounts[paymentMethod as 'ltc' | 'usdt' | 'usdc'],
        usd_amount: `$${finalPrice.toFixed(2)}`,
        wallet_address: paymentMethod === 'card' ? 'CARD_PAYMENT' : addresses[paymentMethod as 'ltc' | 'usdt' | 'usdc'],
        transaction_hash: paymentMethod === 'card' ? 'CARD_PAYMENT' : transactionHash.trim(),
        timestamp: now.toLocaleString(),
        payment_details: paymentDetails
      }, 'oOUohwA9rZZVgOJMi');

      // Set success message based on payment type
      const successMessage = planType 
        ? `🎉 ${planType.charAt(0).toUpperCase() + planType.slice(1)} subscription payment submitted successfully!`
        : '🎉 Wallet top-up payment submitted successfully!';
      
      setSuccess(successMessage);
      
      // Add a notification that persists after modal closes
      if (window.addGlobalNotification) {
        window.addGlobalNotification(
          planType 
            ? `Subscription payment of $${finalPrice.toFixed(2)} submitted! You'll be notified once approved.`
            : `Wallet top-up of $${finalPrice.toFixed(2)} submitted! Funds will be added once approved.`,
          'success'
        );
      }
      
      setTimeout(() => {
        onClose();
        setSuccess(null);
        setTransactionHash('');
        setPromoCode('');
        setPromoApplied(false);
        setDiscountAmount(0);
        setCardDetails({
          number: '',
          expiryMonth: '',
          expiryYear: '',
          cvv: '',
          name: '',
          email: '',
          address: '',
          city: '',
          zipCode: '',
          country: ''
        });
      }, 2000);
    } catch (error) {
      console.error('Payment error:', error);
      setError('Failed to process payment');
    } finally {
      setSending(false);
    }
  };


  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold text-white">
              Complete Payment
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-2 bg-red-500/10 border border-red-500/20 rounded text-red-500 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-2 bg-green-500/10 border border-green-500/20 rounded text-green-500 text-sm">
            {success}
          </div>
        )}

        {!isWalletTopUp && planType !== 'lifetime' && (
          <div className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Enter promo code "
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                disabled={promoApplied}
              />
              {promoApplied ? (
                <button
                  onClick={removePromoCode}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Remove
                </button>
              ) : (
                <button
                  onClick={applyPromoCode}
                  disabled={!promoCode.trim()}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <Tag size={16} />
                  Apply
                </button>
              )}
            </div>
            {promoApplied && (
              <div className="mt-2 p-2 bg-green-500/10 border border-green-500/20 rounded text-green-500 text-sm">
                DOOMWALLET10 promo applied! Original: ${basePrice.toFixed(2)} → Final: ${finalPrice.toFixed(2)} (Save ${discountAmount.toFixed(2)})
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2 mb-4 flex-wrap">
          {['ltc', 'usdt', 'usdc', 'card', 'paypal'].map((method) => (
            <button
              key={method}
              onClick={() => setPaymentMethod(method as 'ltc' | 'usdt' | 'usdc' | 'card' | 'paypal')}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                paymentMethod === method
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
              }`}
            >
              {method === 'ltc' ? 'Litecoin' : 
               method === 'usdt' ? 'USDT' : 
               method === 'usdc' ? 'USDC' : 
               method === 'card' ? 'Card' : 'PayPal'}
            </button>
          ))}
        </div>

        <div className="bg-slate-800 rounded-lg p-4 mb-4 border border-slate-700">
          {paymentMethod === 'paypal' ? (
            <div className="text-center py-4">
              <img 
                src="https://www.paypalobjects.com/webstatic/en_US/i/buttons/PP_logo_h_200x51.png" 
                alt="PayPal" 
                className="h-12 mx-auto mb-4"
              />
              <p className="text-white font-medium mb-2">Pay with PayPal</p>
              <p className="text-gray-400 text-sm mb-4">
                Join our Discord server to complete your PayPal payment securely.
              </p>
              <a
                href="https://discord.gg/y7eF2pj3BU"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#5865F2] hover:bg-[#4752C4] text-white px-4 py-2 rounded-lg transition-colors"
              >
                Join Discord Server
              </a>
            </div>
          ) : paymentMethod === 'card' ? (
            <div className="space-y-4">
              <div className="text-center mb-4">
                <CreditCard className="w-12 h-12 text-red-500 mx-auto mb-2" />
                <p className="text-white font-medium">Credit/Debit Card Payment</p>
                <p className="text-gray-400 text-sm">Amount: ${finalPrice.toFixed(2)} USD</p>
                {promoApplied && (
                  <p className="text-xs text-green-400 mt-1">
                    Original: ${basePrice.toFixed(2)} | You save: ${discountAmount.toFixed(2)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3">
                <input
                  type="text"
                  placeholder="Card Number"
                  value={cardDetails.number}
                  onChange={(e) => handleCardDetailsChange('number', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="MM"
                    value={cardDetails.expiryMonth}
                    onChange={(e) => handleCardDetailsChange('expiryMonth', e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="text"
                    placeholder="YY"
                    value={cardDetails.expiryYear}
                    onChange={(e) => handleCardDetailsChange('expiryYear', e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="text"
                    placeholder="CVV"
                    value={cardDetails.cvv}
                    onChange={(e) => handleCardDetailsChange('cvv', e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Cardholder Name"
                  value={cardDetails.name}
                  onChange={(e) => handleCardDetailsChange('name', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                <input
                  type="email"
                  placeholder="Email Address"
                  value={cardDetails.email}
                  onChange={(e) => handleCardDetailsChange('email', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                <input
                  type="text"
                  placeholder="Address (Optional)"
                  value={cardDetails.address}
                  onChange={(e) => handleCardDetailsChange('address', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="City (Optional)"
                    value={cardDetails.city}
                    onChange={(e) => handleCardDetailsChange('city', e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="text"
                    placeholder="ZIP Code (Optional)"
                    value={cardDetails.zipCode}
                    onChange={(e) => handleCardDetailsChange('zipCode', e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Country (Optional)"
                  value={cardDetails.country}
                  onChange={(e) => handleCardDetailsChange('country', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="text-xs text-gray-400 space-y-1">
                <p>• Card details will be sent securely to admin</p>
                <p>• Manual processing required for approval</p>
                <p>• You will be notified once processed</p>
              </div>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-6 h-6 animate-spin text-red-500" />
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2 mb-4">
                <TrendingUp size={14} className="text-green-500" />
                <span className="text-xs text-gray-400">
                  Current Rates: 
                  <span className="text-white ml-1">
                    LTC ${rates.ltc.toFixed(2)} | USDT $1.00 | USDC $1.00
                  </span>
                </span>
              </div>

              <div className="text-center mb-4">
                <p className="text-sm text-gray-400">Amount to Pay</p>
                <p className="text-xl font-bold text-white mt-1">
                  {cryptoAmounts[paymentMethod as 'ltc' | 'usdt' | 'usdc']} {paymentMethod.toUpperCase()}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  (≈ ${finalPrice.toFixed(2)} USD)
                </p>
                {promoApplied && (
                  <p className="text-xs text-green-400 mt-1">
                    Original: ${basePrice.toFixed(2)} | You save: ${discountAmount.toFixed(2)}
                  </p>
                )}
                {paymentMethod === 'usdc' && (
                  <p className="text-xs text-blue-400 mt-2">
                    Supported Networks: BEP20, Polygon
                  </p>
                )}
              </div>

              <div className="flex flex-col items-center gap-4 mb-4">
                <QRCodeSVG 
                  value={addresses[paymentMethod as 'ltc' | 'usdt' | 'usdc']}
                  size={160}
                  bgColor="#1e293b"
                  fgColor="#ffffff"
                  level="L"
                  includeMargin={false}
                />
                
                <div className="flex items-center gap-2 bg-slate-900 p-2 rounded border border-slate-700 w-full">
                  <code className="flex-1 text-xs text-white break-all">
                    {addresses[paymentMethod as 'ltc' | 'usdt' | 'usdc']}
                  </code>
                  <button
                    onClick={() => copyToClipboard(addresses[paymentMethod as 'ltc' | 'usdt' | 'usdc'])}
                    className="p-1 hover:bg-slate-800 rounded transition-colors"
                  >
                    {copied ? (
                      <Check size={14} className="text-green-500" />
                    ) : (
                      <Copy size={14} className="text-gray-400 hover:text-white" />
                    )}
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={transactionHash}
                onChange={(e) => setTransactionHash(e.target.value)}
                placeholder="Enter transaction hash"
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white mb-4 focus:outline-none focus:ring-2 focus:ring-red-500"
              />

              <div className="text-xs text-gray-400 space-y-1">
                <p>• Send exact amount shown above</p>
                <p>• Enter transaction hash after payment</p>
                <p>• Approval required for activation</p>
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handlePaymentConfirmation}
            disabled={sending || success || (loading && paymentMethod !== 'paypal' && paymentMethod !== 'card') || (!transactionHash.trim() && paymentMethod !== 'paypal' && paymentMethod !== 'card')}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : success ? (
              <>
                <Check className="w-4 h-4" />
                Confirmed!
              </>
            ) : paymentMethod === 'paypal' ? (
              'Continue to Discord'
            ) : paymentMethod === 'card' ? (
              'Submit Card Payment'
            ) : (
              'Confirm Payment'
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PaymentModal;