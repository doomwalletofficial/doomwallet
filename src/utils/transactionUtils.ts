import { Transaction, UserData } from '../types';

export const getPendingTransactions = (users: UserData[]) => {
  const deposits = users.flatMap(user => 
    user.transactions
      .filter(t => t.type === 'deposit' && t.status === 'pending')
      .map(t => ({ ...t, user }))
  );

  const cardRequests = users.flatMap(user =>
    user.transactions
      .filter(t => t.type === 'card_creation' && t.status === 'pending')
      .map(t => ({ ...t, user }))
  );

  const cardTopUps = users.flatMap(user =>
    user.transactions
      .filter(t => t.type === 'card_topup' && t.status === 'pending')
      .map(t => ({ ...t, user }))
  );

  const subscriptions = users.flatMap(user =>
    user.transactions
      .filter(t => t.type === 'subscription' && t.status === 'pending')
      .map(t => ({ ...t, user }))
  );

  return {
    deposits,
    cardRequests,
    cardTopUps,
    subscriptions,
    total: deposits.length + cardRequests.length + cardTopUps.length + subscriptions.length
  };
};

export const formatTransactionAmount = (amount: number, cryptoAmount?: string, paymentMethod?: string) => {
  if (cryptoAmount && paymentMethod) {
    return `${cryptoAmount} ${paymentMethod.toUpperCase()} (₺${amount.toFixed(2)})`;
  }
  return `₺${amount.toFixed(2)}`;
};

export const getTransactionTypeLabel = (type: Transaction['type']) => {
  switch (type) {
    case 'deposit':
      return 'Wallet Top-up';
    case 'card_creation':
      return 'Card Request';
    case 'card_topup':
      return 'Card Top-up';
    case 'subscription':
      return 'Subscription';
    default:
      return type;
  }
};