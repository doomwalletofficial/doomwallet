import React, { useState } from 'react';
import { CreditCard, Check, Clock, Crown, Plus, Lock, Eye, EyeOff, ArrowUpCircle, XCircle, AlertCircle, Loader2, Package, Copy, RefreshCw, Coins, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PaymentModal from './PaymentModal';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import emailjs from '@emailjs/browser';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  planPrice?: string;
  planType?: string;
  isWalletTopUp?: boolean;
}

const Wallet: React.FC = () => {
  const { userData, user, refreshUserData } = useAuth();
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCardDetails, setShowCardDetails] = useState<Record<string, boolean>>({});
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [cardTopUpAmount, setCardTopUpAmount] = useState('');
  const [showOrders, setShowOrders] = useState(false);
  const [cardRequestSuccess, setCardRequestSuccess] = useState(false);
  const [cardRequestMessage, setCardRequestMessage] = useState('');
  
  // VCC Credits system
  const vccCredits = userData?.vccCredits || 0;
  const hasCredits = vccCredits > 0;
  const cardCost = 3; // $3 per card when credits are exhausted
  
  const walletBalance = typeof userData?.balance === 'number' ? userData.balance : 0;
  const cardsBalance = userData?.virtualCards?.reduce((total, card) => total + card.balance, 0) || 0;
  const totalBalance = walletBalance + cardsBalance;
  const usdBalance = (totalBalance / 34).toFixed(2);
  const virtualCards = userData?.virtualCards || [];

  const getPendingRequests = () => {
    return (userData?.transactions || [])
      .filter(t => t.status === 'pending')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const getCompletedRequests = () => {
    return (userData?.transactions || [])
      .filter(t => {
        // Show all transactions except pending ones
        // For card creation, only hide admin-added cards (those without a transaction)
        if (t.type === 'card_creation') {
          return t.status !== 'pending' && t.description === 'Virtual card request';
        }
        return t.status !== 'pending';
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const refreshBalance = async () => {
    if (!user) return;
    setRefreshing(true);
    setError(null);
    setSuccess(null);
    
    try {
      await refreshUserData();
      setSuccess('Balance refreshed successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to refresh balance');
      setTimeout(() => setError(null), 3000);
    } finally {
      setRefreshing(false);
    }
  };

  const toggleCardDetails = (cardId: string) => {
    setShowCardDetails(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  const requestNewCard = async () => {
    if (!user) return;
    
    // Check if user needs to pay for card
    const needsPayment = !hasCredits;
    const costInTRY = needsPayment ? cardCost * 34 : 0; // $3 = 102 TRY
    
    if (needsPayment && walletBalance < costInTRY) {
      setError(`Insufficient balance. You need ₺${costInTRY.toFixed(2)} to request a new card (no free credits remaining)`);
      return;
    }
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    setCardRequestSuccess(false); // Reset notification state

    try {
      const transactionId = crypto.randomUUID();
      const now = new Date();

      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        ...(needsPayment && { balance: walletBalance - costInTRY }),
        ...(!needsPayment && { vccCredits: vccCredits - 1 }),
        transactions: [
          ...(userData?.transactions || []),
          {
            id: transactionId,
            type: 'card_creation',
            amount: costInTRY,
            description: needsPayment 
              ? `Virtual card request (Paid: ₺${costInTRY.toFixed(2)})` 
              : `Virtual card request (Free credit used)`,
            createdAt: now.toISOString(),
            status: 'pending'
          }
        ]
      });

      // Send email notification for new card request
      await emailjs.send('service_k7hza5n', 'template_ep7d7a6', {
        admin_email: 'hrishas23@gmail.com',
        user_email: user.email,
        user_name: user.displayName || 'User',
        payment_method: 'N/A',
        crypto_amount: '0',
        usd_amount: needsPayment ? `$${cardCost.toFixed(2)}` : '$0.00',
        wallet_address: 'N/A',
        transaction_hash: 'N/A',
        timestamp: now.toLocaleString(),
        payment_details: `New Card Request${needsPayment ? ' (PAID)' : ' (FREE CREDIT)'}
User: ${user.displayName || 'User'}
Email: ${user.email}
Type: Virtual Card Request
${needsPayment ? `Cost: ₺${costInTRY.toFixed(2)} ($${cardCost.toFixed(2)})` : 'Used 1 free credit'}
Remaining Credits: ${needsPayment ? vccCredits : vccCredits - 1}
Transaction ID: ${transactionId}
Time: ${now.toLocaleString()}`
      }, 'oOUohwA9rZZVgOJMi');

      // IMPORTANT: Set notification BEFORE refreshUserData to ensure it shows
      const notificationMessage = needsPayment 
        ? `Virtual card request submitted! Payment of ₺${costInTRY.toFixed(2)} processed. You'll receive your card details within 24 hours.`
        : `Virtual card request submitted using 1 free credit! You'll receive your card details within 24 hours.`;
      
      console.log('Setting card request notification:', notificationMessage); // Debug log
      setCardRequestMessage(notificationMessage);
      setCardRequestSuccess(true);
      
      // Show immediate success message in wallet section
      const successMessage = needsPayment 
        ? `Card request sent successfully! Charged ₺${costInTRY.toFixed(2)} from wallet.`
        : 'Card request sent successfully! Used 1 free credit.';
      setSuccess(successMessage);
      
      // Add global notification that persists
      if (window.addGlobalNotification) {
        window.addGlobalNotification(notificationMessage, 'success');
      }
      
      // Auto-hide the floating notification after 8 seconds
      setTimeout(() => {
        console.log('Hiding card request notification'); // Debug log
        setCardRequestSuccess(false);
        setCardRequestMessage('');
      }, 8000);
      
      await refreshUserData();
    } catch (err) {
      console.error('Error requesting new card:', err);
      setError('Failed to request new card');
      setCardRequestSuccess(false); // Reset on error
    } finally {
      setLoading(false);
    }
  };

  const requestCardTopUp = async (cardId: string, amount: number) => {
    if (!user) {
      setError('Please sign in to continue');
      return;
    }

    if (!amount || isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (amount > walletBalance) {
      setError('Insufficient wallet balance');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const userRef = doc(db, 'users', user.uid);
      const card = virtualCards.find(c => c.id === cardId);
      
      if (!card) {
        throw new Error('Card not found');
      }

      if (!card.isActive) {
        throw new Error('Card is inactive');
      }

      const transactionId = crypto.randomUUID();
      const now = new Date();

      await updateDoc(userRef, {
        balance: walletBalance - amount,
        transactions: [
          ...(userData?.transactions || []),
          {
            id: transactionId,
            type: 'card_topup',
            amount,
            cardId,
            description: `Card top-up request for card ending in ${card.number.slice(-4)}`,
            createdAt: now.toISOString(),
            status: 'pending'
          }
        ]
      });

      // Send email notification for card top-up
      await emailjs.send('service_k7hza5n', 'template_ep7d7a6', {
        admin_email: 'hrishas23@gmail.com',
        user_email: user.email,
        user_name: user.displayName || 'User',
        payment_method: 'Internal Transfer',
        crypto_amount: '0',
        usd_amount: (amount / 34).toFixed(2),
        wallet_address: 'N/A',
        transaction_hash: 'N/A',
        timestamp: now.toLocaleString(),
        payment_details: `Card Top-up Request
User: ${user.displayName || 'User'}
Email: ${user.email}
Type: Card Top-up
Card: **** ${card.number.slice(-4)}
Amount: ₺${amount.toFixed(2)}
USD Value: $${(amount / 34).toFixed(2)}
Transaction ID: ${transactionId}
Time: ${now.toLocaleString()}`
      }, 'oOUohwA9rZZVgOJMi');

      setSuccess('Top-up request sent successfully!');
      setSelectedCard(null);
      setCardTopUpAmount('');
      await refreshUserData();
    } catch (err) {
      console.error('Error requesting card top-up:', err);
      setError(err instanceof Error ? err.message : 'Failed to request card top-up');
    } finally {
      setLoading(false);
    }
  };

  const formatSubscriptionInfo = () => {
    if (!userData?.isSubscribed) return null;

    if (userData.subscriptionType === 'lifetime') {
      return {
        type: 'Lifetime',
        badge: 'bg-purple-500/10 text-purple-500',
        icon: <Crown className="w-4 h-4" />,
        endDate: null
      };
    }

    const endDate = userData.subscriptionEndDate 
      ? new Date(userData.subscriptionEndDate)
      : null;

    const daysRemaining = endDate 
      ? Math.ceil((endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
      : null;

    const subscriptionTypes = {
      beginner: 'Beginner',
      basic: 'Basic',
      premium: 'Premium'
    };

    return {
      type: subscriptionTypes[userData.subscriptionType as keyof typeof subscriptionTypes] || userData.subscriptionType,
      badge: userData.subscriptionType === 'premium' 
        ? 'bg-yellow-500/10 text-yellow-500'
        : userData.subscriptionType === 'basic'
        ? 'bg-blue-500/10 text-blue-500'
        : 'bg-green-500/10 text-green-500',
      daysRemaining,
      endDate: endDate?.toLocaleDateString()
    };
  };

  const subscriptionInfo = formatSubscriptionInfo();

  const handleLifetimeUpgrade = () => {
    setTopUpAmount('2040'); // $60 * 34 TRY
    setIsPaymentModalOpen(true);
  };

  if (!userData?.isSubscribed) {
    return (
      <section id="wallet" className="py-16 md:py-24 bg-slate-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-700 text-center">
              <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-3">Wallet Locked</h2>
              {userData?.subscriptionPending ? (
                <>
                  <p className="text-gray-400 mb-4">
                    Your subscription is pending approval. Please wait while we verify your payment.
                  </p>
                  <div className="bg-yellow-500/10 text-yellow-500 p-4 rounded-lg inline-block">
                    Payment verification in progress...
                  </div>
                </>
              ) : (
                <>
                  <p className="text-gray-400 mb-6">
                    Purchase a subscription to unlock your wallet and access all features.
                  </p>
                  <a 
                    href="#pricing"
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center"
                  >
                    View Plans
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="wallet" className="py-16 md:py-24 bg-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-500">
              {success}
            </div>
          )}

          {/* Card Request Success Notification */}
          {cardRequestSuccess && (
            <div className="fixed top-20 right-4 z-[9999] max-w-sm animate-[bounceIn_0.6s_ease-out]">
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 shadow-xl backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <div className="bg-green-500/20 p-2 rounded-full flex-shrink-0">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-green-500 font-semibold mb-1">🎉 Request Submitted!</h4>
                    <p className="text-green-400 text-sm leading-relaxed">{cardRequestMessage}</p>
                  </div>
                  <button
                    onClick={() => {
                      console.log('Manual close notification'); // Debug log
                      setCardRequestSuccess(false);
                      setCardRequestMessage('');
                    }}
                    className="text-green-400 hover:text-green-300 transition-colors flex-shrink-0"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="mb-6 bg-red-500/10 rounded-lg p-4 border border-red-500/20">
            <div className="flex items-center gap-3">
              <div className="bg-red-500/20 p-2 rounded-lg">
                <Clock className="text-red-500" size={24} />
              </div>
              <div>
                <h3 className="text-white font-medium">Team Working Hours</h3>
                <p className="text-gray-400">2:30 AM - 6:30 PM UTC</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-700 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <CreditCard className="w-8 h-8 text-red-500 mr-3" />
                <h2 className="text-2xl font-bold text-white">My Wallet</h2>
              </div>
              {userData?.subscriptionType !== 'lifetime' && (
                <button
                  onClick={handleLifetimeUpgrade}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors duration-200"
                >
                  <Crown size={18} />
                  Upgrade to Lifetime ($60)
                </button>
              )}
              {subscriptionInfo && (
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${subscriptionInfo.badge}`}>
                  {subscriptionInfo.icon}
                  <span className="font-medium">{subscriptionInfo.type}</span>
                  {subscriptionInfo.endDate && (
                    <span className="text-sm">
                      ({subscriptionInfo.daysRemaining} days left)
                    </span>
                  )}
                </div>
              )}
              <button 
                onClick={refreshBalance}
                disabled={refreshing}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-gray-400 mb-2">Wallet Balance</p>
                  <h3 className="text-2xl font-bold text-white">₺{walletBalance.toFixed(2)}</h3>
                </div>
                <div>
                  <p className="text-gray-400 mb-2">VCC Credits</p>
                  <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Coins className="w-6 h-6 text-yellow-500" />
                    {vccCredits}
                  </h3>
                  <p className="text-xs text-gray-500">Free virtual card requests</p>
                </div>
              </div>
              
              <div className="bg-slate-700 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-gray-400 text-xs">Cards Balance</p>
                    <p className="text-white text-xl font-bold">₺{cardsBalance.toFixed(2)}</p>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-slate-700 pt-4">
                <p className="text-gray-400 mb-2">Total Balance</p>
                <h3 className="text-3xl font-bold text-white mb-1">₺{totalBalance.toFixed(2)}</h3>
                <p className="text-sm text-gray-400">≈ ${usdBalance} USD</p>
              </div>

              <div className="mt-6">
                <div className="flex flex-col space-y-4">
                  <input
                    type="number"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    placeholder="Enter amount in TRY"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <button
                    onClick={() => {
                      if (topUpAmount) {
                        setIsPaymentModalOpen(true);
                      } else {
                        setError('Please enter an amount');
                      }
                    }}
                    disabled={!topUpAmount}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Top Up Wallet
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-xl p-6 border border-slate-700 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Package className="w-6 h-6 text-red-500" />
                <h3 className="text-xl font-bold text-white">Virtual Cards</h3>
                <div className="bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full text-xs font-medium">
                  {vccCredits} credits left
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                {!hasCredits && (
                  <p className="text-xs text-gray-400">
                    Next card: ₺{(cardCost * 34).toFixed(2)} ($3.00)
                  </p>
                )}
                <button 
                  onClick={requestNewCard}
                  disabled={loading}
                  className="flex items-center gap-2 text-red-500 hover:text-red-400 transition-all duration-200 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Requesting...
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      {hasCredits ? 'Request New Card (Free)' : `Request New Card (₺${(cardCost * 34).toFixed(2)})`}
                    </>
                  )}
                </button>
              </div>
            </div>

            {!hasCredits && (
              <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-blue-500" />
                  <p className="text-blue-500 text-sm">
                    No free credits remaining. New virtual cards cost $3.00 each (₺{(cardCost * 34).toFixed(2)}).
                  </p>
                </div>
              </div>
            )}

            {virtualCards.length === 0 ? (
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">No virtual cards yet</p>
                <p className="text-sm text-gray-500">Request your first virtual card to start shopping</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                  <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                  <p className="text-sm text-yellow-500">
                    To add funds to a card, first top up your wallet balance, then use the "Top Up" button on the card.
                  </p>
                </div>
                {virtualCards.map((card) => (
                  <div
                    key={card.id}
                    className="bg-slate-800 rounded-lg p-4 border border-slate-700"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <CreditCard className="w-5 h-5 text-red-500 mr-2" />
                        <span className="text-white font-medium">
                          •••• {card.number.slice(-4)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleCardDetails(card.id)}
                          className="text-gray-400 hover:text-white transition-colors"
                          title={showCardDetails[card.id] ? 'Hide Details' : 'Show Details'}
                        >
                          {showCardDetails[card.id] ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                        <span className={`text-sm ${card.isActive ? 'text-green-500' : 'text-red-500'}`}>
                          {card.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    {showCardDetails[card.id] && (
                      <div className="mt-2 p-3 bg-slate-900 rounded border border-slate-700 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Card Number:</span>
                          <span className="text-white font-mono">{card.number}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Expiry:</span>
                          <span className="text-white">{card.expiryDate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">CVV:</span>
                          <span className="text-white font-mono">{card.cvv}</span>
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-gray-400">Balance: ₺{card.balance.toFixed(2)}</span>
                      {selectedCard === card.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={cardTopUpAmount}
                            onChange={(e) => setCardTopUpAmount(e.target.value)}
                            placeholder="Amount"
                            className="w-24 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                          />
                          <button
                            onClick={() => requestCardTopUp(card.id, parseFloat(cardTopUpAmount))}
                            disabled={loading}
                            className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-sm transition-colors duration-200 disabled:opacity-50"
                          >
                            {loading ? 'Adding...' : 'Add'}
                          </button>
                          <button
                            onClick={() => {
                              setSelectedCard(null);
                              setCardTopUpAmount('');
                            }}
                            className="text-gray-400 hover:text-white"
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setSelectedCard(card.id)}
                          className="flex items-center gap-1 text-red-500 hover:text-red-400 transition-colors duration-200"
                          disabled={!card.isActive}
                        >
                          <ArrowUpCircle size={16} />
                          <span className="text-sm">Top Up</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 rounded-xl p-6 border border-slate-700">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Package className="w-6 h-6 text-red-500" />
                <h3 className="text-xl font-bold text-white">My Orders</h3>
              </div>
              <button
                onClick={() => setShowOrders(!showOrders)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                {showOrders ? 'Hide' : 'Show'} Orders
              </button>
            </div>

            {showOrders && (
              <div className="space-y-4">
                {getPendingRequests().length === 0 && getCompletedRequests().length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                    <p className="text-gray-400">No orders yet</p>
                  </div>
                ) : (
                  <>
                    {getPendingRequests().length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-3">Pending Orders</h4>
                        <div className="space-y-2">
                          {getPendingRequests().map(request => (
                            <div
                              key={request.id}
                              className="bg-slate-800 rounded-lg p-4 border border-slate-700"
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-white font-medium">
                                    {request.type === 'card_creation' 
                                      ? 'New Card Request' 
                                      : request.type === 'card_topup'
                                      ? 'Card Top-up'
                                      : request.type === 'deposit'
                                      ? 'Wallet Top-up'
                                      : request.type}
                                  </p>
                                  <p className="text-sm text-gray-400">
                                    {new Date(request.createdAt).toLocaleDateString()}
                                  </p>
                                  {(request.type === 'card_topup' || request.type === 'deposit') && (
                                    <p className="text-sm text-gray-400">
                                      Amount: ₺{request.amount.toFixed(2)}
                                      {request.cryptoAmount && (
                                        <span className="ml-2">
                                          ({request.cryptoAmount} {request.paymentMethod?.toUpperCase()})
                                        </span>
                                      )}
                                    </p>
                                  )}
                                </div>
                                <span className="px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full text-sm">
                                  Pending
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {getCompletedRequests().length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-3">Order History</h4>
                        <div className="space-y-2">
                          {getCompletedRequests().map(request => (
                            <div
                              key={request.id}
                              className="bg-slate-800 rounded-lg p-4 border border-slate-700"
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-white font-medium">
                                    {request.type === 'card_creation' 
                                      ? 'New Card Request' 
                                      : request.type === 'card_topup'
                                      ? 'Card Top-up'
                                      : request.type === 'deposit'
                                      ? 'Wallet Top-up'
                                      : request.type}
                                  </p>
                                  <p className="text-sm text-gray-400">
                                    {new Date(request.createdAt).toLocaleDateString()}
                                  </p>
                                  {(request.type === 'card_topup' || request.type === 'deposit') && (
                                    <p className="text-sm text-gray-400">
                                      Amount: ₺{request.amount.toFixed(2)}
                                      {request.cryptoAmount && (
                                        <span className="ml-2">
                                          ({request.cryptoAmount} {request.paymentMethod?.toUpperCase()})
                                        </span>
                                      )}
                                    </p>
                                  )}
                                </div>
                                <span className={`px-3 py-1 rounded-full text-sm ${
                                  request.status === 'completed'
                                    ? 'bg-green-500/10 text-green-500'
                                    : 'bg-red-500/10 text-red-500'
                                }`}>
                                  {request.status === 'completed' ? 'Approved' : 'Rejected'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <PaymentModal 
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setTopUpAmount('');
        }}
        planPrice={`$${(parseFloat(topUpAmount) / 34).toFixed(2)}`}
        isWalletTopUp={topUpAmount !== '2040'}
        planType={topUpAmount === '2040' ? 'lifetime' : undefined}
      />
    </section>
  );
};

export default Wallet;