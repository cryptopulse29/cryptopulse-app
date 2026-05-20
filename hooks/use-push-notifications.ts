/**
 * usePushNotifications Hook
 * Manages push notifications setup and handling
 */

import { useEffect, useState, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import {
  initializePushNotifications,
  getPushNotificationToken,
  handleNotificationResponse,
  handleNotificationReceived,
  sendPriceAlertNotification,
  sendTradingSignalNotification,
  sendMarketUpdateNotification,
  checkNotificationPermissions,
  requestNotificationPermissions,
  type PushNotificationToken,
} from '@/lib/services/push-notifications';

export interface NotificationState {
  token: string | null;
  platform: 'ios' | 'android' | 'web' | null;
  permissionsGranted: boolean;
  loading: boolean;
  error: string | null;
}

export function usePushNotifications() {
  const [state, setState] = useState<NotificationState>({
    token: null,
    platform: null,
    permissionsGranted: false,
    loading: true,
    error: null,
  });

  // Initialize notifications on mount
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        setState((prev) => ({ ...prev, loading: true, error: null }));

        // Initialize push notifications
        await initializePushNotifications();

        // Check permissions
        const permissionsGranted = await checkNotificationPermissions();
        setState((prev) => ({ ...prev, permissionsGranted }));

        // Get push token
        if (permissionsGranted) {
          const pushToken = await getPushNotificationToken();
          if (pushToken) {
            setState((prev) => ({
              ...prev,
              token: pushToken.token,
              platform: pushToken.platform,
              loading: false,
            }));
          } else {
            setState((prev) => ({ ...prev, loading: false }));
          }
        } else {
          setState((prev) => ({ ...prev, loading: false }));
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Error initializing notifications';
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          loading: false,
        }));
      }
    };

    initializeNotifications();
  }, []);

  // Request permissions
  const requestPermissions = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const granted = await requestNotificationPermissions();
      setState((prev) => ({ ...prev, permissionsGranted: granted }));

      if (granted) {
        const pushToken = await getPushNotificationToken();
        if (pushToken) {
          setState((prev) => ({
            ...prev,
            token: pushToken.token,
            platform: pushToken.platform,
          }));
        }
      }

      setState((prev) => ({ ...prev, loading: false }));
      return granted;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error requesting permissions';
      setState((prev) => ({
        ...prev,
        error: errorMessage,
        loading: false,
      }));
      return false;
    }
  }, []);

  // Send price alert
  const sendPriceAlert = useCallback(
    async (
      coinSymbol: string,
      currentPrice: number,
      targetPrice: number,
      direction: 'above' | 'below'
    ) => {
      try {
        const notificationId = await sendPriceAlertNotification(
          coinSymbol,
          currentPrice,
          targetPrice,
          direction
        );
        return notificationId;
      } catch (error) {
        console.error('Error sending price alert:', error);
        return null;
      }
    },
    []
  );

  // Send trading signal
  const sendTradingSignal = useCallback(
    async (coinSymbol: string, signal: 'buy' | 'sell' | 'hold', strength: number) => {
      try {
        const notificationId = await sendTradingSignalNotification(coinSymbol, signal, strength);
        return notificationId;
      } catch (error) {
        console.error('Error sending trading signal:', error);
        return null;
      }
    },
    []
  );

  // Send market update
  const sendMarketUpdate = useCallback(async (title: string, message: string) => {
    try {
      const notificationId = await sendMarketUpdateNotification(title, message);
      return notificationId;
    } catch (error) {
      console.error('Error sending market update:', error);
      return null;
    }
  }, []);

  // Listen for notification responses
  useEffect(() => {
    const unsubscribeResponse = handleNotificationResponse((notification) => {
      console.log('Notification response:', notification);
      // Handle notification tap
      if (notification.request.content.data?.type === 'price_alert') {
        // Navigate to coin detail
        console.log('Navigate to coin:', notification.request.content.data.coinSymbol);
      }
    });

    const unsubscribeReceived = handleNotificationReceived((notification) => {
      console.log('Notification received:', notification);
    });

    return () => {
      unsubscribeResponse();
      unsubscribeReceived();
    };
  }, []);

  return {
    ...state,
    requestPermissions,
    sendPriceAlert,
    sendTradingSignal,
    sendMarketUpdate,
  };
}
