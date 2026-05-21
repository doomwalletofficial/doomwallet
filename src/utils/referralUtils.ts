import { doc, updateDoc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export const generateReferralCode = () => {
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
  }
  return result;
};

export const validateReferralCode = async (code: string) => {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, 'users'), where('referralCode', '==', code))
    );
    
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error validating referral code:', error);
    return false;
  }
};

export const createReferralReward = async (userId: string, referredUserId: string, amount: number) => {
  try {
    const reward = {
      id: crypto.randomUUID(),
      userId,
      referredUserId,
      amount,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      await updateDoc(userRef, {
        referralRewards: [...(userData.referralRewards || []), reward]
      });
    }

    return reward;
  } catch (error) {
    console.error('Error creating referral reward:', error);
    throw error;
  }
};