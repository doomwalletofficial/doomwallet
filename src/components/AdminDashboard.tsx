import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserData, VirtualCard } from '../types';
import { CreditCard, DollarSign, Users, Loader2, RefreshCw, CheckCircle, XCircle, Plus, X, ArrowUpCircle, Trash2, Bell, Edit2, Wallet, Eye, EyeOff, Edit, ArrowDown, Crown, Coins, Minus } from 'lucide-react';
import { generateCardNumber, generateExpiryDate, generateCVV } from '../utils/cardUtils';

const SUBSCRIPTION_TIERS = ['beginner', 'basic', 'premium', 'lifetime'] as const;

const getNextTier = (currentTier: string | undefined) => {
  if (!currentTier) return 'beginner';
  const currentIndex = SUBSCRIPTION_TIERS.indexOf(currentTier as any);
  if (currentIndex === -1 || currentIndex === SUBSCRIPTION_TIERS.length - 1) return null;
  return SUBSCRIPTION_TIERS[currentIndex + 1];
};

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<Array<UserData & { id: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCardForm, setShowCardForm] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiryDate: '',
    cvv: '',
    balance: ''
  });
  const [showPendingRequests, setShowPendingRequests] = useState(true);
  const [showTopUpRequests, setShowTopUpRequests] = useState(false);
  const [editingCard, setEditingCard] = useState<{
    userId: string;
    cardId: string;
    balance: string;
  } | null>(null);
  const [editingCardInfo, setEditingCardInfo] = useState<{
    userId: string;
    cardId: string;
    number: string;
    expiryDate: string;
    cvv: string;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showCardDetails, setShowCardDetails] = useState<Record<string, boolean>>({});
  const [editingCredits, setEditingCredits] = useState<{userId: string, credits: number} | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const rejectAllRequests = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      for (const user of users) {
        const userRef = doc(db, 'users', user.id);
        
        // Get all pending transactions
        const pendingTransactions = user.transactions.filter(t => t.status === 'pending');
        
        if (pendingTransactions.length === 0) continue;

        // Update all pending transactions to failed
        const updatedTransactions = user.transactions.map(t => 
          t.status === 'pending' ? { ...t, status: 'failed' } : t
        );

        // Reset subscription pending status if exists
        if (user.subscriptionPending) {
          await updateDoc(userRef, {
            transactions: updatedTransactions,
            subscriptionPending: false
          });
        } else {
          await updateDoc(userRef, {
            transactions: updatedTransactions
          });
        }
      }

      await fetchUsers();
      setSuccess('All pending requests have been rejected');
    } catch (err) {
      console.error('Error rejecting requests:', err);
      setError('Failed to reject all requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      let usersData = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data() as UserData
      }));

      // Sort users: subscribed users first, sorted by subscription date
      usersData.sort((a, b) => {
        // If both are subscribed, sort by subscription date
        if (a.isSubscribed && b.isSubscribed) {
          const aDate = a.transactions.find(t => 
            t.type === 'subscription' && t.status === 'completed'
          )?.createdAt || '';
          const bDate = b.transactions.find(t => 
            t.type === 'subscription' && t.status === 'completed'
          )?.createdAt || '';
          return bDate.localeCompare(aDate); // Most recent first
        }
        // Put subscribed users before non-subscribed
        if (a.isSubscribed && !b.isSubscribed) return -1;
        if (!a.isSubscribed && b.isSubscribed) return 1;
        // For non-subscribed users, sort by creation date
        return b.createdAt.localeCompare(a.createdAt);
      });

      setUsers(usersData);
    } catch (err) {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const toggleCardDetails = (cardId: string) => {
    setShowCardDetails(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  const getPendingRequestCount = (user: UserData) => {
    return user.transactions.filter(t => 
      (t.type === 'card_creation' || t.type === 'card_topup') && t.status === 'pending'
    ).length;
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    setSuccess(null);
    try {
      await fetchUsers();
      setSuccess('Data refreshed successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to refresh data');
      setTimeout(() => setError(null), 3000);
    } finally {
      setRefreshing(false);
    }
  };

  const updateCardBalance = async (userId: string, cardId: string, newBalance: number) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const updatedCards = user.virtualCards.map(card =>
        card.id === cardId ? { ...card, balance: newBalance } : card
      );

      await updateDoc(userRef, {
        virtualCards: updatedCards,
        transactions: [
          ...user.transactions,
          {
            id: crypto.randomUUID(),
            type: 'card_creation',
            amount: 0,
            description: 'Card balance updated by admin',
            createdAt: new Date().toISOString(),
            status: 'completed'
          }
        ]
      });

      await fetchUsers();
      setSuccess('Card balance updated successfully');
      setEditingCard(null);
    } catch (err) {
      setError('Failed to update card balance');
    }
  };

  const updateCardInfo = async (userId: string, cardId: string) => {
    if (!editingCardInfo) return;
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const updatedCards = user.virtualCards.map(card =>
        card.id === cardId ? {
          ...card,
          number: editingCardInfo.number,
          expiryDate: editingCardInfo.expiryDate,
          cvv: editingCardInfo.cvv
        } : card
      );

      await updateDoc(userRef, {
        virtualCards: updatedCards
      });

      await fetchUsers();
      setSuccess('Card information updated successfully');
      setEditingCardInfo(null);
    } catch (err) {
      setError('Failed to update card information');
    }
  };

  const upgradeSubscription = async (userId: string) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) throw new Error('User not found');

      const userData = userDoc.data() as UserData;
      const nextTier = getNextTier(userData.subscriptionType);
      
      if (!nextTier) {
        setError('User already has the highest subscription tier');
        return;
      }

      // Calculate subscription end date for non-lifetime plans
      let subscriptionEndDate = undefined;
      if (nextTier !== 'lifetime') {
        const date = new Date();
        date.setMonth(date.getMonth() + 1);
        subscriptionEndDate = date.toISOString();
      }

      await updateDoc(userRef, {
        subscriptionType: nextTier,
        isSubscribed: true,
        subscriptionEndDate,
        transactions: [
          ...(userData.transactions || []),
          {
            id: crypto.randomUUID(),
            type: 'subscription',
            amount: nextTier === 'premium' ? 64.99 : nextTier === 'basic' ? 39.99 : nextTier === 'lifetime' ? 199.99 : 9.99,
            description: `Subscription upgraded to ${nextTier}`,
            createdAt: new Date().toISOString(),
            status: 'completed',
            subscriptionType: nextTier
          }
        ]
      });

      await fetchUsers();
      setSuccess(`Subscription upgraded to ${nextTier} successfully`);
    } catch (err) {
      setError('Failed to upgrade subscription');
    }
  };

  const updateBalance = async (userId: string, newAmount: number) => {
    if (!newAmount || isNaN(newAmount)) {
      setError('Please enter a valid amount');
      return;
    }

    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) throw new Error('User not found');

      const userData = userDoc.data() as UserData;
      const currentBalance = typeof userData.balance === 'number' ? userData.balance : 0;
      const updatedBalance = currentBalance + newAmount;
      
      await updateDoc(userRef, {
        balance: updatedBalance,
        transactions: [
          ...(userData.transactions || []),
          {
            id: crypto.randomUUID(),
            type: 'deposit',
            amount: newAmount,
            description: 'Admin balance adjustment',
            createdAt: new Date().toISOString(),
            status: 'completed'
          }
        ]
      });

      await fetchUsers();
      setSuccess(`Balance updated successfully. New balance: ₺${updatedBalance.toFixed(2)}`);
      setAmount('');
      setSelectedUser(null);
    } catch (err) {
      setError('Failed to update balance');
    }
  };

  const updateUserCredits = async (userId: string, newCredits: number) => {
    if (newCredits < 0) return;
    
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        vccCredits: newCredits
      });
      
      // Update local state
      setUsers(prev => prev.map(user => 
        user.id === userId 
          ? { ...user, vccCredits: newCredits }
          : user
      ));
      
      setEditingCredits(null);
      setSuccess(`Updated VCC credits to ${newCredits} for user`);
    } catch (error) {
      console.error('Error updating credits:', error);
      setError('Failed to update VCC credits');
    }
  };

  const handleSubscriptionApproval = async (userId: string, approved: boolean) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const pendingTransaction = user.transactions.find(t => 
        t.type === 'subscription' && t.status === 'pending'
      );

      if (!pendingTransaction) throw new Error('No pending subscription found');

      const subscriptionType = pendingTransaction.subscriptionType || 'basic';

      const updates: any = {
        isSubscribed: approved,
        subscriptionPending: false,
        subscriptionType: approved ? subscriptionType : null,
        transactions: user.transactions.map(t => 
          t.type === 'subscription' && t.status === 'pending'
            ? { ...t, status: approved ? 'completed' : 'failed' }
            : t
        )
      };

      if (!approved) {
        // Roll back VCC credits that were added optimistically on payment submission
        const planCredits = subscriptionType === 'beginner' ? 5 : 
                            subscriptionType === 'basic' ? 30 : 
                            subscriptionType === 'premium' ? 50 : 
                            subscriptionType === 'lifetime' ? 50 : 0;
        updates.vccCredits = Math.max(0, (user.vccCredits || 0) - planCredits);
        // Also clear subscription dates set on submission
        updates.subscriptionStartDate = null;
        updates.subscriptionEndDate = null;
      }

      await updateDoc(userRef, updates);
      await fetchUsers();
      setSuccess(`Subscription ${approved ? 'approved' : 'rejected'} successfully`);
    } catch (err) {
      setError(`Failed to ${approved ? 'approve' : 'reject'} subscription`);
    }
  };

  const createVirtualCard = async (userId: string) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const newCard: VirtualCard = {
        id: crypto.randomUUID(),
        number: cardDetails.number || generateCardNumber(),
        expiryDate: cardDetails.expiryDate || generateExpiryDate(),
        cvv: cardDetails.cvv || generateCVV(),
        balance: parseFloat(cardDetails.balance) || 0,
        isActive: true,
        createdAt: new Date().toISOString()
      };

      await updateDoc(userRef, {
        virtualCards: [...(user.virtualCards || []), newCard],
        transactions: [
          ...user.transactions,
          {
            id: crypto.randomUUID(),
            type: 'card_creation',
            amount: 0,
            description: 'Virtual card created',
            createdAt: new Date().toISOString(),
            status: 'completed'
          }
        ]
      });

      await fetchUsers();
      setSuccess('Virtual card created successfully');
      setShowCardForm(false);
      setCardDetails({
        number: '',
        expiryDate: '',
        cvv: '',
        balance: ''
      });
    } catch (err) {
      setError('Failed to create virtual card');
    }
  };

  const closeVirtualCard = async (userId: string, cardId: string) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const updatedCards = user.virtualCards.map(card => 
        card.id === cardId ? { ...card, isActive: false } : card
      );

      await updateDoc(userRef, {
        virtualCards: updatedCards,
        transactions: [
          ...user.transactions,
          {
            id: crypto.randomUUID(),
            type: 'card_creation',
            amount: 0,
            description: 'Virtual card closed',
            createdAt: new Date().toISOString(),
            status: 'completed'
          }
        ]
      });

      await fetchUsers();
      setSuccess('Virtual card closed successfully');
    } catch (err) {
      setError('Failed to close virtual card');
    }
  };

  const deleteVirtualCard = async (userId: string, cardId: string) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const updatedCards = user.virtualCards.filter(card => card.id !== cardId);

      await updateDoc(userRef, {
        virtualCards: updatedCards,
        transactions: [
          ...user.transactions,
          {
            id: crypto.randomUUID(),
            type: 'card_creation',
            amount: 0,
            description: 'Virtual card deleted',
            createdAt: new Date().toISOString(),
            status: 'completed'
          }
        ]
      });

      await fetchUsers();
      setSuccess('Virtual card deleted successfully');
    } catch (err) {
      setError('Failed to delete virtual card');
    }
  };

  const getPendingCardRequests = () => {
    return users.filter(user => 
      user.transactions.some(t => 
        (t.type === 'card_creation' || t.type === 'card_topup') && t.status === 'pending'
      )
    ).map(user => ({
      ...user,
      pendingCardCount: user.transactions.filter(t => 
        (t.type === 'card_creation' || t.type === 'card_topup') && t.status === 'pending'
      ).length
    }));
  };

  const getPendingTopUpRequests = () => {
    return users.filter(user =>
      user.transactions.some(t =>
        t.type === 'card_topup' && t.status === 'pending'
      )
    );
  };

  const getPendingBalanceUpdates = () => {
    return users.filter(user =>
      user.transactions.some(t =>
        t.type === 'deposit' && t.status === 'pending'
      )
    );
  };

  const handleBalanceUpdate = async (userId: string, transactionId: string, approved: boolean) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const transaction = user.transactions.find(t => 
        t.id === transactionId && t.type === 'deposit' && t.status === 'pending'
      );

      if (!transaction) throw new Error('Transaction not found');

      const updatedTransactions = user.transactions.map(t =>
        t.id === transactionId
          ? { ...t, status: approved ? 'completed' : 'failed' }
          : t
      );

      const updates: any = {
        transactions: updatedTransactions
      };

      if (approved) {
        const currentBalance = typeof user.balance === 'number' ? user.balance : 0;
        updates.balance = currentBalance + transaction.amount;
      }

      await updateDoc(userRef, updates);
      await fetchUsers();
      setSuccess(`Balance update ${approved ? 'approved' : 'rejected'} successfully`);
    } catch (err) {
      console.error('Error handling balance update:', err);
      setError(`Failed to ${approved ? 'approve' : 'reject'} balance update`);
    }
  };

  const getPendingSubscriptions = () => {
    return users.filter(user => user.subscriptionPending);
  };

  const handleCardRequest = async (userId: string, approved: boolean) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const pendingRequest = user.transactions.find(t => 
        t.type === 'card_creation' && t.status === 'pending'
      );

      if (!pendingRequest) throw new Error('No pending card request found');

      if (approved) {
        const newCard: VirtualCard = {
          id: crypto.randomUUID(),
          number: generateCardNumber(),
          expiryDate: generateExpiryDate(),
          cvv: generateCVV(),
          balance: 0,
          isActive: true,
          createdAt: new Date().toISOString()
        };

        await updateDoc(userRef, {
          virtualCards: [...(user.virtualCards || []), newCard],
          transactions: user.transactions.map(t => 
            t.id === pendingRequest.id
              ? { ...t, status: 'completed' }
              : t
          )
        });
      } else {
        // Determine if user paid with balance or credits and refund accordingly
        const wasPaid = pendingRequest.description?.includes('Paid:');
        const refundUpdates: any = {
          transactions: user.transactions.map(t => 
            t.id === pendingRequest.id
              ? { ...t, status: 'failed' }
              : t
          )
        };
        if (wasPaid) {
          // Refund wallet balance
          refundUpdates.balance = (user.balance || 0) + pendingRequest.amount;
        } else {
          // Restore VCC credit
          refundUpdates.vccCredits = (user.vccCredits || 0) + 1;
        }
        await updateDoc(userRef, refundUpdates);
      }

      await fetchUsers();
      setSuccess(`Card request ${approved ? 'approved' : 'rejected'} successfully`);
    } catch (err) {
      setError(`Failed to ${approved ? 'approve' : 'reject'} card request`);
    }
  };

  const handleCardTopUp = async (userId: string, transactionId: string, approved: boolean) => {
    setError(null);
    setSuccess(null);
    
    try {
      const userRef = doc(db, 'users', userId);
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');

      const transaction = user.transactions.find(t => 
        t.id === transactionId && t.type === 'card_topup' && t.status === 'pending'
      );

      if (!transaction) throw new Error('Transaction not found');

      const card = user.virtualCards.find(c => c.id === transaction.cardId);
      if (!card) throw new Error('Card not found');

      const updatedTransactions = user.transactions.map(t =>
        t.id === transactionId
          ? { ...t, status: approved ? 'completed' : 'failed' }
          : t
      );

      const updates: any = {
        transactions: updatedTransactions
      };

      if (approved) {
        const updatedCards = user.virtualCards.map(c =>
          c.id === transaction.cardId
            ? { ...c, balance: c.balance + transaction.amount }
            : c
        );
        updates.virtualCards = updatedCards;
      } else {
        // Refund the wallet balance if rejected
        updates.balance = user.balance + transaction.amount;
      }

      await updateDoc(userRef, updates);
      await fetchUsers();
      setSuccess(`Card top-up ${approved ? 'approved' : 'rejected'} successfully`);
    } catch (err) {
      console.error('Error handling card top-up:', err);
      setError(`Failed to ${approved ? 'approve' : 'reject'} card top-up`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen pt-24">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  const pendingRequests = getPendingCardRequests();
  const pendingTopUps = getPendingTopUpRequests();
  const pendingSubscriptions = getPendingSubscriptions();
  const pendingBalanceUpdates = getPendingBalanceUpdates();
  const totalPendingRequests = pendingRequests.length + pendingTopUps.length + pendingSubscriptions.length + pendingBalanceUpdates.length;
  const hasPendingRequests = totalPendingRequests > 0;

  return (
    <div className="container mx-auto px-4 pt-24 pb-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors duration-200 disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            onClick={() => setShowPendingRequests(!showPendingRequests)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
              hasPendingRequests 
                ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                : 'bg-slate-700 text-gray-400'
            }`}
          >
            <Bell className={`w-5 h-5 ${hasPendingRequests ? 'animate-pulse' : ''}`} />
            Pending Requests
            {hasPendingRequests && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {totalPendingRequests}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowTopUpRequests(!showTopUpRequests)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
              pendingTopUps.length > 0
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-700 text-gray-400'
            }`}
          >
            <ArrowDown className={`w-5 h-5 ${pendingTopUps.length > 0 ? 'animate-pulse' : ''}`} />
            Top-up Requests
            {pendingTopUps.length > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {pendingTopUps.length}
              </span>
            )}
          </button>
          <button
            onClick={rejectAllRequests}
            disabled={loading || !hasPendingRequests}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Rejecting...
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5" />
                Reject All
              </>
            )}
          </button>
        </div>
      </div>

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

      {showPendingRequests && hasPendingRequests && (
        <div className="mb-8 space-y-8">
          {pendingSubscriptions.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Pending Subscriptions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingSubscriptions.map(user => {
                  const pendingSubscription = user.transactions.find(t => 
                    t.type === 'subscription' && t.status === 'pending'
                  );
                  
                  return (
                    <div key={user.id} className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{user.name}</h3>
                          <p className="text-sm text-gray-400">{user.email}</p>
                        </div>
                        <Users className="text-yellow-500" size={20} />
                      </div>
                      <div className="mb-4">
                        <p className="text-white">
                          Requesting {pendingSubscription?.subscriptionType?.toUpperCase()} subscription
                        </p>
                        <p className="text-sm text-gray-400">
                          Amount: ₺{pendingSubscription?.amount.toFixed(2)}
                        </p>
                        {pendingSubscription?.cryptoAmount && (
                          <p className="text-sm text-gray-400">
                            Payment: {pendingSubscription.cryptoAmount} {pendingSubscription.paymentMethod?.toUpperCase()}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSubscriptionApproval(user.id, true)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                          <CheckCircle size={16} />
                          Approve
                        </button>
                        <button
                          onClick={() => handleSubscriptionApproval(user.id, false)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {pendingBalanceUpdates.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Pending Balance Updates</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingBalanceUpdates.map(user => {
                  const pendingUpdates = user.transactions.filter(t =>
                    t.type === 'deposit' && t.status === 'pending'
                  );

                  return pendingUpdates.map(update => (
                    <div key={update.id} className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{user.name}</h3>
                          <p className="text-sm text-gray-400">{user.email}</p>
                        </div>
                        <DollarSign className="text-yellow-500" size={20} />
                      </div>
                      <div className="mb-4">
                        <p className="text-white">Amount: ₺{update.amount.toFixed(2)}</p>
                        <p className="text-sm text-gray-400">Method: {update.paymentMethod || 'Unknown'}</p>
                        {update.cryptoAmount && (
                          <p className="text-sm text-gray-400">
                            Payment: {update.cryptoAmount} {update.paymentMethod?.toUpperCase()}
                          </p>
                        )}
                        {update.transactionHash && (
                          <p className="text-sm text-gray-400">
                            TX: {update.transactionHash.slice(0, 8)}...{update.transactionHash.slice(-8)}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleBalanceUpdate(user.id, update.id, true)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                          <CheckCircle size={16} />
                          Approve
                        </button>
                        <button
                          onClick={() => handleBalanceUpdate(user.id, update.id, false)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      </div>
                    </div>
                  ));
                })}
              </div>
            </div>
          )}

          {pendingRequests.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Pending Card Requests</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingRequests.map(user => {
                  const cardCreationRequests = user.transactions.filter(t =>
                    t.type === 'card_creation' && t.status === 'pending'
                  );

                  const cardTopUpRequests = user.transactions.filter(t =>
                    t.type === 'card_topup' && t.status === 'pending'
                  );

                  return (
                    <div key={user.id} className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{user.name}</h3>
                          <p className="text-sm text-gray-400">{user.email}</p>
                        </div>
                        <CreditCard className="text-yellow-500" size={20} />
                      </div>

                      {cardCreationRequests.length > 0 && (
                        <div className="mb-4">
                          <p className="text-white">
                            Requesting {cardCreationRequests.length} new virtual card{cardCreationRequests.length > 1 ? 's' : ''}
                          </p>
                          <p className="text-sm text-gray-400">Current cards: {user.virtualCards?.length || 0}</p>
                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={() => handleCardRequest(user.id, true)}
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                            >
                              <CheckCircle size={16} />
                              Approve
                            </button>
                            <button
                              onClick={() => handleCardRequest(user.id, false)}
                              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                            >
                              <XCircle size={16} />
                              Reject
                            </button>
                          </div>
                        </div>
                      )}

                      {cardTopUpRequests.map(request => {
                        const card = user.virtualCards.find(c => c.id === request.cardId);
                        return (
                          <div key={request.id} className="mt-4 p-3 bg-slate-900 rounded border border-slate-700">
                            <p className="text-white mb-2">
                              Card Top-up Request: ₺{request.amount.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-400 mb-2">
                              Card: •••• {card?.number.slice(-4)}
                            </p>
                            {request.cryptoAmount && (
                              <p className="text-sm text-gray-400 mb-2">
                                Payment: {request.cryptoAmount} {request.paymentMethod?.toUpperCase()}
                              </p>
                            )}
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleCardTopUp(user.id, request.id, true)}
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors duration-200 flex items-center justify-center gap-1"
                              >
                                <CheckCircle size={14} />
                                Approve
                              </button>
                              <button
                                onClick={() => handleCardTopUp(user.id, request.id, false)}
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors duration-200 flex items-center justify-center gap-1"
                              >
                                <XCircle size={14} />
                                Reject
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(user => (
          <div key={user.id} className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">{user.name}</h3>
                <p className="text-sm text-gray-400">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Users size={16} className="text-gray-400" />
                <span className="text-sm text-gray-400">
                  {user.isAdmin ? 'Admin' : 'User'}
                </span>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Balance</span>
                <span className="text-white font-semibold">₺{(typeof user.balance === 'number' ? user.balance : 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">VCC Credits</span>
                {editingCredits?.userId === user.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateUserCredits(user.id!, Math.max(0, editingCredits.credits - 1))}
                      className="p-1 bg-red-600 hover:bg-red-700 rounded text-white"
                    >
                      <Minus size={12} />
                    </button>
                    <input
                      type="number"
                      value={editingCredits.credits}
                      onChange={(e) => setEditingCredits({...editingCredits, credits: parseInt(e.target.value) || 0})}
                      className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white text-sm text-center"
                      min="0"
                    />
                    <button
                      onClick={() => updateUserCredits(user.id!, editingCredits.credits + 1)}
                      className="p-1 bg-green-600 hover:bg-green-700 rounded text-white"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => updateUserCredits(user.id!, editingCredits.credits)}
                      className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white text-xs"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingCredits(null)}
                      className="px-2 py-1 bg-gray-600 hover:bg-gray-700 rounded text-white text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-yellow-500" />
                    <span className="text-white">{user.vccCredits || 0}</span>
                    <button
                      onClick={() => setEditingCredits({userId: user.id!, credits: user.vccCredits || 0})}
                      className="text-blue-500 hover:text-blue-400 text-xs"
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Virtual Cards</span>
                <span className="text-white font-semibold">
                  {user.virtualCards?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-gray-400">Subscription</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${
                    user.isSubscribed 
                      ? user.subscriptionType === 'lifetime'
                        ? 'text-purple-500'
                        : user.subscriptionType === 'premium'
                        ? 'text-yellow-500'
                        : 'text-blue-500'
                      : 'text-red-500'
                  }`}>
                    {user.isSubscribed 
                      ? `${user.subscriptionType?.charAt(0).toUpperCase()}${user.subscriptionType?.slice(1)}` 
                      : 'Not Subscribed'}
                  </span>
                  {user.isSubscribed && user.subscriptionType !== 'lifetime' && (
                    <button
                      onClick={() => upgradeSubscription(user.id)}
                      className="text-yellow-500 hover:text-yellow-400"
                      title="Upgrade Subscription"
                    >
                      <ArrowUpCircle size={16} />
                    </button>
                  )}
                  {user.subscriptionType === 'lifetime' && (
                    <Crown className="text-purple-500" size={16} />
                  )}
                </div>
              </div>
              {user.subscriptionEndDate && user.subscriptionType !== 'lifetime' && (
                <p className="text-sm text-gray-400 mt-1">
                  Expires: {new Date(user.subscriptionEndDate).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="space-y-3">
              {selectedUser === user.id ? (
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Amount (TRY)"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <button
                    onClick={() => {
                      updateBalance(user.id, Number(amount));
                      setSelectedUser(null);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors duration-200"
                  >
                    <DollarSign size={16} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setSelectedUser(user.id)}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <DollarSign size={16} />
                  Update Balance
                </button>
              )}

              {showCardForm && selectedUser === user.id ? (
                <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-3">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-white font-medium">New Virtual Card</h4>
                    <button 
                      onClick={() => {
                        setShowCardForm(false);
                        setSelectedUser(null);
                      }}
                      className="text-gray-400 hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                    placeholder="Card Number (optional)"
                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={cardDetails.expiryDate}
                      onChange={(e) => setCardDetails({ ...cardDetails, expiryDate: e.target.value })}
                      placeholder="Expiry Date (optional)"
                      className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <input
                      type="text"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                      placeholder="CVV (optional)"
                      className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <input
                    type="number"
                    value={cardDetails.balance}
                    onChange={(e) => setCardDetails({ ...cardDetails, balance: e.target.value })}
                    placeholder="Initial Balance (optional)"
                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <button
                    onClick={() => createVirtualCard(user.id)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <CreditCard size={16} />
                    Create Card
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setSelectedUser(user.id);
                    setShowCardForm(true);
                  }}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <Plus size={16} />
                  Add Virtual Card
                </button>
              )}

              {user.virtualCards?.map(card => (
                <div key={card.id} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <CreditCard size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-400">
                        {card.isActive ? 'Active' : 'Closed'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleCardDetails(card.id)}
                        className="text-gray-400 hover:text-white"
                        title={showCardDetails[card.id] ? 'Hide Details' : 'Show Details'}
                      >
                        {showCardDetails[card.id] ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                      {card.isActive && (
                        <>
                          <button
                            onClick={() => setEditingCard({ userId: user.id, cardId: card.id, balance: card.balance.toString() })}
                            className="text-gray-400 hover:text-white"
                            title="Edit Balance"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => setEditingCardInfo({
                              userId: user.id,
                              cardId: card.id,
                              number: card.number,
                              expiryDate: card.expiryDate,
                              cvv: card.cvv
                            })}
                            className="text-gray-400 hover:text-white"
                            title="Edit Card Info"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => closeVirtualCard(user.id, card.id)}
                            className="text-gray-400 hover:text-white"
                            title="Close Card"
                          >
                            <Wallet size={16} />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => deleteVirtualCard(user.id, card.id)}
                        className="text-red-500 hover:text-red-400"
                        title="Delete Card"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {editingCard?.cardId === card.id ? (
                    <div className="flex gap-2 mb-3">
                      <input
                        type="number"
                        value={editingCard.balance}
                        onChange={(e) => setEditingCard({ ...editingCard, balance: e.target.value })}
                        placeholder="New Balance"
                        className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                      <button
                        onClick={() => updateCardBalance(user.id, card.id, Number(editingCard.balance))}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors duration-200"
                      >
                        <CheckCircle size={16} />
                      </button>
                      <button
                        onClick={() => setEditingCard(null)}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors duration-200"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-gray-400">Balance</span>
                      <span className="text-white font-semibold">₺{card.balance.toFixed(2)}</span>
                    </div>
                  )}

                  {editingCardInfo?.cardId === card.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editingCardInfo.number}
                        onChange={(e) => setEditingCardInfo({ ...editingCardInfo, number: e.target.value })}
                        placeholder="Card Number"
                        className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editingCardInfo.expiryDate}
                          onChange={(e) => setEditingCardInfo({ ...editingCardInfo, expiryDate: e.target.value })}
                          placeholder="Expiry Date"
                          className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                        <input
                          type="text"
                          value={editingCardInfo.cvv}
                          onChange={(e) => setEditingCardInfo({ ...editingCardInfo, cvv: e.target.value })}
                          placeholder="CVV"
                          className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateCardInfo(user.id, card.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors duration-200"
                        >
                          Save Changes
                        </button>
                        <button
                          onClick={() => setEditingCardInfo(null)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors duration-200"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ) : showCardDetails[card.id] && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Card Number</span>
                        <span className="text-white font-mono">{card.number}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Expiry Date</span>
                        <span className="text-white font-mono">{card.expiryDate}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">CVV</span>
                        <span className="text-white font-mono">{card.cvv}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;