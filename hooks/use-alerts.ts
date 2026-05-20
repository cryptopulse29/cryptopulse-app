/**
 * useAlerts Hook
 * Manages alerts and notifications
 */

import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useSubscription } from '@/lib/subscription-context';
import { canCreateAlert } from '@/lib/services/subscription';
import {
  PriceAlert,
  AlertNotification,
  createAlert,
  createAlertNotification,
  deleteAlert,
  toggleAlert,
  updateAlert,
  getAlertStats,
} from '@/lib/services/alerts';

const ALERTS_STORAGE_KEY = 'user_alerts';
const NOTIFICATIONS_STORAGE_KEY = 'alert_notifications';

export function useAlerts() {
  const { tier, featureAccess } = useSubscription();
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [notifications, setNotifications] = useState<AlertNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load alerts from storage on mount
  useEffect(() => {
    loadAlerts();
  }, []);

  // Set up notification handler
  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const stored = await AsyncStorage.getItem(ALERTS_STORAGE_KEY);
      const storedNotifications = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);

      if (stored) {
        setAlerts(JSON.parse(stored));
      }

      if (storedNotifications) {
        setNotifications(JSON.parse(storedNotifications));
      }

      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load alerts';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const addAlert = useCallback(
    async (coinId: number, coinSymbol: string, type: any, triggerValue: number, comparison: 'above' | 'below') => {
      try {
        // Check if user can create more alerts
        if (!canCreateAlert(tier, alerts.length)) {
          throw new Error('Vous avez atteint le nombre maximum d\'alertes pour votre plan');
        }

        const newAlert = createAlert(coinId, coinSymbol, type, triggerValue, comparison);
        const updatedAlerts = [...alerts, newAlert];

        setAlerts(updatedAlerts);
        await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(updatedAlerts));
        setError(null);

        return newAlert;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to create alert';
        setError(errorMessage);
        throw err;
      }
    },
    [alerts, tier]
  );

  const removeAlert = useCallback(
    async (alertId: string) => {
      try {
        const updatedAlerts = deleteAlert(alerts, alertId);
        setAlerts(updatedAlerts);
        await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(updatedAlerts));
        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete alert';
        setError(errorMessage);
        throw err;
      }
    },
    [alerts]
  );

  const toggleAlertStatus = useCallback(
    async (alertId: string) => {
      try {
        const alert = alerts.find(a => a.id === alertId);
        if (!alert) throw new Error('Alert not found');

        const updatedAlert = toggleAlert(alert);
        const updatedAlerts = alerts.map(a => (a.id === alertId ? updatedAlert : a));

        setAlerts(updatedAlerts);
        await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(updatedAlerts));
        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to toggle alert';
        setError(errorMessage);
        throw err;
      }
    },
    [alerts]
  );

  const triggerAlert = useCallback(
    async (alert: PriceAlert, currentValue: number) => {
      try {
        // Create notification
        const notification = createAlertNotification(alert, currentValue);
        const updatedNotifications = [notification, ...notifications];

        // Update alert
        const updatedAlert = updateAlert(alert, {
          lastTriggeredAt: new Date(),
          notificationSent: true,
        });
        const updatedAlerts = alerts.map(a => (a.id === alert.id ? updatedAlert : a));

        setAlerts(updatedAlerts);
        setNotifications(updatedNotifications);

        await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(updatedAlerts));
        await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updatedNotifications));

        // Send push notification (if permissions granted)
        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: notification.title,
              body: notification.message,
              data: { alertId: alert.id, coinSymbol: alert.coinSymbol },
            },
            trigger: null, // Send immediately
          });
        } catch (notifError) {
          console.log('Notification not sent:', notifError);
        }

        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to trigger alert';
        setError(errorMessage);
      }
    },
    [alerts, notifications]
  );

  const clearNotifications = useCallback(async () => {
    try {
      setNotifications([]);
      await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify([]));
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to clear notifications';
      setError(errorMessage);
    }
  }, []);

  const stats = getAlertStats(alerts);

  return {
    alerts,
    notifications,
    loading,
    error,
    stats,
    addAlert,
    removeAlert,
    toggleAlertStatus,
    triggerAlert,
    clearNotifications,
    maxAlerts: featureAccess.maxAlerts,
    remainingAlerts: Math.max(0, featureAccess.maxAlerts - alerts.length),
  };
}
