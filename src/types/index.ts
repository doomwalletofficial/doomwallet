export type NavItem = {
  label: string;
  href: string;
};

export type Feature = {
  title: string;
  description: string;
  icon: string;
};

export type TrustIndicator = {
  title: string;
  value: string;
  description: string;
};

export type Language = {
  code: string;
  name: string;
  flag: string;
};

export interface UserData {
  name: string;
  email: string;
  createdAt: string;
  balance: number;
  isAdmin?: boolean;
  isSubscribed?: boolean;
  subscriptionPending?: boolean;
  subscriptionType?: 'beginner' | 'basic' | 'premium' | 'lifetime';
  subscriptionStartDate?: string;
  subscriptionEndDate?: string;
  autoRenew?: boolean;
  virtualCards: VirtualCard[];
  transactions: Transaction[];
  vccCredits?: number;
}

export interface VirtualCard {
  id: string;
  number: string;
  expiryDate: string;
  cvv: string;
  balance: number;
  isActive: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'purchase' | 'card_creation' | 'subscription' | 'card_topup';
  amount: number;
  description: string;
  createdAt: string;
  status: 'pending' | 'completed' | 'failed';
  subscriptionType?: 'beginner' | 'basic' | 'premium' | 'lifetime';
  cardId?: string;
  transactionHash?: string;
  paymentMethod?: string;
  cryptoAmount?: string;
}