/**
 * Subscription Context
 * Provides subscription state and methods throughout the app
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SubscriptionTier, UserSubscription, getFeatureAccess, FeatureAccess } from './services/subscription';

interface SubscriptionContextType {
  tier: SubscriptionTier;
  subscription: UserSubscription | null;
  featureAccess: FeatureAccess;
  loading: boolean;
  error: string | null;
  upgradeSubscription: (newTier: SubscriptionTier) => Promise<void>;
  cancelSubscription: () => Promise<void>;
  refreshSubscription: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

/**
 * Subscription Provider Component
 */
export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [tier, setTier] = useState<SubscriptionTier>('free');
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load subscription from storage on mount
  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      setLoading(true);
      const stored = await AsyncStorage.getItem('userSubscription');
      
      if (stored) {
        const sub = JSON.parse(stored) as UserSubscription;
        setSubscription(sub);
        setTier(sub.tier);
      } else {
        // Create default free subscription
        const defaultSub: UserSubscription = {
          userId: 'default', // In production, this would be from auth
          tier: 'free',
          startDate: new Date(),
          endDate: null,
          autoRenew: false,
          paymentMethod: 'none',
        };
        setSubscription(defaultSub);
        setTier('free');
        await AsyncStorage.setItem('userSubscription', JSON.stringify(defaultSub));
      }
      
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load subscription';
      setError(errorMessage);
      setTier('free');
    } finally {
      setLoading(false);
    }
  };

  const upgradeSubscription = async (newTier: SubscriptionTier) => {
    try {
      setLoading(true);
      
      if (!subscription) {
        throw new Error('No subscription found');
      }

      // In production, this would call a Stripe/RevenueCat API
      // For now, we'll just update the local state
      const upgraded: UserSubscription = {
        ...subscription,
        tier: newTier,
        startDate: new Date(),
        endDate: newTier === 'free' ? new Date() : null,
        autoRenew: newTier === 'premium',
      };

      setSubscription(upgraded);
      setTier(newTier);
      await AsyncStorage.setItem('userSubscription', JSON.stringify(upgraded));
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upgrade subscription';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const cancelSubscription = async () => {
    try {
      setLoading(true);
      
      if (!subscription) {
        throw new Error('No subscription found');
      }

      // In production, this would call a Stripe/RevenueCat API
      const cancelled: UserSubscription = {
        ...subscription,
        tier: 'free',
        endDate: new Date(),
        autoRenew: false,
      };

      setSubscription(cancelled);
      setTier('free');
      await AsyncStorage.setItem('userSubscription', JSON.stringify(cancelled));
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel subscription';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const refreshSubscription = async () => {
    await loadSubscription();
  };

  const featureAccess = getFeatureAccess(tier);

  const value: SubscriptionContextType = {
    tier,
    subscription,
    featureAccess,
    loading,
    error,
    upgradeSubscription,
    cancelSubscription,
    refreshSubscription,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

/**
 * Hook to use subscription context
 */
export function useSubscription() {
  const context = useContext(SubscriptionContext);
  
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  
  return context;
}
