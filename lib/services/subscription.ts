/**
 * Subscription Service
 * Manages user subscription tiers and feature access
 */

export type SubscriptionTier = 'free' | 'premium';

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  price: number;
  billingPeriod: 'monthly' | 'annual';
  features: {
    maxAlerts: number;
    historyDays: number;
    advancedIndicators: boolean;
    tradingSignals: boolean;
    pdfReports: boolean;
    prioritySupport: boolean;
  };
}

export interface UserSubscription {
  userId: string;
  tier: SubscriptionTier;
  startDate: Date;
  endDate: Date | null;
  autoRenew: boolean;
  paymentMethod: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

export interface FeatureAccess {
  maxAlerts: number;
  historyDays: number;
  advancedIndicators: boolean;
  tradingSignals: boolean;
  pdfReports: boolean;
  prioritySupport: boolean;
}

/**
 * Subscription plans definition
 */
export const SUBSCRIPTION_PLANS: Record<SubscriptionTier, SubscriptionPlan[]> = {
  free: [
    {
      tier: 'free',
      name: 'Gratuit',
      price: 0,
      billingPeriod: 'monthly',
      features: {
        maxAlerts: 3,
        historyDays: 7,
        advancedIndicators: false,
        tradingSignals: false,
        pdfReports: false,
        prioritySupport: false,
      },
    },
  ],
  premium: [
    {
      tier: 'premium',
      name: 'Premium Mensuel',
      price: 4.99,
      billingPeriod: 'monthly',
      features: {
        maxAlerts: 999,
        historyDays: 365,
        advancedIndicators: true,
        tradingSignals: true,
        pdfReports: true,
        prioritySupport: true,
      },
    },
    {
      tier: 'premium',
      name: 'Premium Annuel',
      price: 39.99,
      billingPeriod: 'annual',
      features: {
        maxAlerts: 999,
        historyDays: 365,
        advancedIndicators: true,
        tradingSignals: true,
        pdfReports: true,
        prioritySupport: true,
      },
    },
  ],
};

/**
 * Get feature access for a subscription tier
 */
export function getFeatureAccess(tier: SubscriptionTier): FeatureAccess {
  const plan = SUBSCRIPTION_PLANS[tier][0];
  return plan.features;
}

/**
 * Check if a user has access to a specific feature
 */
export function hasFeatureAccess(tier: SubscriptionTier, feature: keyof FeatureAccess): boolean {
  const access = getFeatureAccess(tier);
  const value = access[feature];
  
  if (typeof value === 'boolean') {
    return value;
  }
  
  // For numeric features (maxAlerts, historyDays), return true if > 0
  return (value as number) > 0;
}

/**
 * Get remaining alerts for a user
 */
export function getRemainingAlerts(tier: SubscriptionTier, usedAlerts: number): number {
  const access = getFeatureAccess(tier);
  return Math.max(0, access.maxAlerts - usedAlerts);
}

/**
 * Check if user can create a new alert
 */
export function canCreateAlert(tier: SubscriptionTier, usedAlerts: number): boolean {
  return getRemainingAlerts(tier, usedAlerts) > 0;
}

/**
 * Get available history days
 */
export function getAvailableHistoryDays(tier: SubscriptionTier): number {
  const access = getFeatureAccess(tier);
  return access.historyDays;
}

/**
 * Format subscription plan for display
 */
export function formatSubscriptionPlan(plan: SubscriptionPlan): {
  displayName: string;
  displayPrice: string;
  savingsPercent?: number;
} {
  const monthlyPrice = plan.billingPeriod === 'annual' ? plan.price / 12 : plan.price;
  const annualPrice = plan.billingPeriod === 'annual' ? plan.price : plan.price * 12;
  
  return {
    displayName: plan.name,
    displayPrice: plan.price === 0 ? 'Gratuit' : `$${plan.price.toFixed(2)}`,
    savingsPercent: plan.billingPeriod === 'annual' ? Math.round((1 - plan.price / (4.99 * 12)) * 100) : undefined,
  };
}

/**
 * Check if subscription is active
 */
export function isSubscriptionActive(subscription: UserSubscription): boolean {
  const now = new Date();
  return subscription.endDate === null || subscription.endDate > now;
}

/**
 * Get days until subscription expires
 */
export function getDaysUntilExpiry(subscription: UserSubscription): number | null {
  if (subscription.endDate === null) {
    return null;
  }
  
  const now = new Date();
  const daysLeft = Math.ceil((subscription.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  return Math.max(0, daysLeft);
}

/**
 * Upgrade subscription tier
 */
export function upgradeSubscription(
  currentSubscription: UserSubscription,
  newTier: SubscriptionTier
): UserSubscription {
  if (currentSubscription.tier === newTier) {
    return currentSubscription;
  }
  
  return {
    ...currentSubscription,
    tier: newTier,
    startDate: new Date(),
    endDate: null,
  };
}

/**
 * Cancel subscription
 */
export function cancelSubscription(subscription: UserSubscription): UserSubscription {
  return {
    ...subscription,
    tier: 'free',
    endDate: new Date(),
    autoRenew: false,
  };
}
