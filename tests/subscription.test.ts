/**
 * Tests for the subscription service
 */

import { describe, it, expect } from 'vitest';
import {
  getFeatureAccess,
  hasFeatureAccess,
  getRemainingAlerts,
  canCreateAlert,
  getAvailableHistoryDays,
  formatSubscriptionPlan,
  isSubscriptionActive,
  getDaysUntilExpiry,
  upgradeSubscription,
  cancelSubscription,
  SUBSCRIPTION_PLANS,
} from '../lib/services/subscription';
import { UserSubscription } from '../lib/services/subscription';

describe('Subscription Service', () => {
  describe('getFeatureAccess', () => {
    it('should return free tier features', () => {
      const features = getFeatureAccess('free');
      expect(features.maxAlerts).toBe(3);
      expect(features.historyDays).toBe(7);
      expect(features.advancedIndicators).toBe(false);
      expect(features.tradingSignals).toBe(false);
      expect(features.pdfReports).toBe(false);
      expect(features.prioritySupport).toBe(false);
    });

    it('should return premium tier features', () => {
      const features = getFeatureAccess('premium');
      expect(features.maxAlerts).toBe(999);
      expect(features.historyDays).toBe(365);
      expect(features.advancedIndicators).toBe(true);
      expect(features.tradingSignals).toBe(true);
      expect(features.pdfReports).toBe(true);
      expect(features.prioritySupport).toBe(true);
    });
  });

  describe('hasFeatureAccess', () => {
    it('should return true for enabled features', () => {
      expect(hasFeatureAccess('premium', 'advancedIndicators')).toBe(true);
      expect(hasFeatureAccess('premium', 'tradingSignals')).toBe(true);
    });

    it('should return false for disabled features on free tier', () => {
      expect(hasFeatureAccess('free', 'advancedIndicators')).toBe(false);
      expect(hasFeatureAccess('free', 'tradingSignals')).toBe(false);
    });

    it('should return true for numeric features with value > 0', () => {
      expect(hasFeatureAccess('free', 'maxAlerts')).toBe(true);
      expect(hasFeatureAccess('premium', 'maxAlerts')).toBe(true);
    });
  });

  describe('getRemainingAlerts', () => {
    it('should calculate remaining alerts correctly', () => {
      expect(getRemainingAlerts('free', 0)).toBe(3);
      expect(getRemainingAlerts('free', 2)).toBe(1);
      expect(getRemainingAlerts('free', 3)).toBe(0);
    });

    it('should return 0 if over limit', () => {
      expect(getRemainingAlerts('free', 5)).toBe(0);
      expect(getRemainingAlerts('premium', 1000)).toBe(0);
    });

    it('should return high number for premium', () => {
      expect(getRemainingAlerts('premium', 0)).toBe(999);
      expect(getRemainingAlerts('premium', 100)).toBe(899);
      expect(getRemainingAlerts('premium', 1000)).toBe(0); // Over limit returns 0
    });
  });

  describe('canCreateAlert', () => {
    it('should return true if alerts available', () => {
      expect(canCreateAlert('free', 0)).toBe(true);
      expect(canCreateAlert('free', 2)).toBe(true);
    });

    it('should return false if alerts exhausted', () => {
      expect(canCreateAlert('free', 3)).toBe(false);
      expect(canCreateAlert('free', 5)).toBe(false);
    });

    it('should always allow premium users as long as under limit', () => {
      expect(canCreateAlert('premium', 0)).toBe(true);
      expect(canCreateAlert('premium', 100)).toBe(true);
      expect(canCreateAlert('premium', 999)).toBe(false); // At limit
    });
  });

  describe('getAvailableHistoryDays', () => {
    it('should return 7 days for free tier', () => {
      expect(getAvailableHistoryDays('free')).toBe(7);
    });

    it('should return 365 days for premium tier', () => {
      expect(getAvailableHistoryDays('premium')).toBe(365);
    });
  });

  describe('formatSubscriptionPlan', () => {
    it('should format free plan correctly', () => {
      const freePlan = SUBSCRIPTION_PLANS.free[0];
      const formatted = formatSubscriptionPlan(freePlan);
      expect(formatted.displayPrice).toBe('Gratuit');
      expect(formatted.displayName).toBe('Gratuit');
    });

    it('should format premium monthly plan', () => {
      const premiumPlan = SUBSCRIPTION_PLANS.premium[0];
      const formatted = formatSubscriptionPlan(premiumPlan);
      expect(formatted.displayPrice).toBe('$4.99');
      expect(formatted.displayName).toBe('Premium Mensuel');
    });

    it('should calculate savings for annual plan', () => {
      const annualPlan = SUBSCRIPTION_PLANS.premium[1];
      const formatted = formatSubscriptionPlan(annualPlan);
      expect(formatted.displayPrice).toBe('$39.99');
      expect(formatted.savingsPercent).toBeGreaterThan(0);
      expect(formatted.savingsPercent).toBeLessThan(100);
    });
  });

  describe('isSubscriptionActive', () => {
    it('should return true for active subscription', () => {
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'premium',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: null,
        autoRenew: true,
        paymentMethod: 'card',
      };
      expect(isSubscriptionActive(subscription)).toBe(true);
    });

    it('should return true if endDate is in future', () => {
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'premium',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        autoRenew: true,
        paymentMethod: 'card',
      };
      expect(isSubscriptionActive(subscription)).toBe(true);
    });

    it('should return false if endDate is in past', () => {
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'free',
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        autoRenew: false,
        paymentMethod: 'none',
      };
      expect(isSubscriptionActive(subscription)).toBe(false);
    });
  });

  describe('getDaysUntilExpiry', () => {
    it('should return null for lifetime subscriptions', () => {
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'premium',
        startDate: new Date(),
        endDate: null,
        autoRenew: true,
        paymentMethod: 'card',
      };
      expect(getDaysUntilExpiry(subscription)).toBe(null);
    });

    it('should calculate days correctly', () => {
      const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'premium',
        startDate: new Date(),
        endDate: futureDate,
        autoRenew: true,
        paymentMethod: 'card',
      };
      const days = getDaysUntilExpiry(subscription);
      expect(days).toBeGreaterThanOrEqual(28);
      expect(days).toBeLessThanOrEqual(31);
    });

    it('should return 0 for expired subscriptions', () => {
      const pastDate = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'free',
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        endDate: pastDate,
        autoRenew: false,
        paymentMethod: 'none',
      };
      expect(getDaysUntilExpiry(subscription)).toBe(0);
    });
  });

  describe('upgradeSubscription', () => {
    it('should upgrade from free to premium', () => {
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'free',
        startDate: new Date(),
        endDate: null,
        autoRenew: false,
        paymentMethod: 'none',
      };
      const upgraded = upgradeSubscription(subscription, 'premium');
      expect(upgraded.tier).toBe('premium');
      expect(upgraded.endDate).toBe(null);
    });

    it('should not change if already on same tier', () => {
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'premium',
        startDate: new Date(),
        endDate: null,
        autoRenew: true,
        paymentMethod: 'card',
      };
      const result = upgradeSubscription(subscription, 'premium');
      expect(result.tier).toBe('premium');
    });
  });

  describe('cancelSubscription', () => {
    it('should downgrade to free tier', () => {
      const subscription: UserSubscription = {
        userId: 'user1',
        tier: 'premium',
        startDate: new Date(),
        endDate: null,
        autoRenew: true,
        paymentMethod: 'card',
      };
      const cancelled = cancelSubscription(subscription);
      expect(cancelled.tier).toBe('free');
      expect(cancelled.endDate).not.toBe(null);
    });
  });
});
