/**
 * Push Notifications Service
 * Manages push notifications for alerts and market updates
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import type { NotificationTriggerInput } from 'expo-notifications';

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface PushNotificationToken {
  token: string;
  platform: 'ios' | 'android' | 'web';
  deviceId: string;
}

/**
 * Initialize push notifications
 */
export async function initializePushNotifications(): Promise<void> {
  // Set notification handler
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  // Request permissions on iOS
  if (Device.isDevice && Device.osName === 'iOS') {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get push notification permissions');
    }
  }

  // Request permissions on Android
  if (Device.isDevice && Device.osName === 'Android') {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Failed to get push notification permissions on Android');
    }
  }
}

/**
 * Get push notification token
 */
export async function getPushNotificationToken(): Promise<PushNotificationToken | null> {
  try {
    if (!Device.isDevice) {
      console.log('Push notifications only work on physical devices');
      return null;
    }

    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      console.warn('Project ID not found in app.json');
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    const platform = Device.osName === 'iOS' ? 'ios' : Device.osName === 'Android' ? 'android' : 'web';
    const deviceId = Device.modelName || 'unknown';

    return {
      token: token.data,
      platform,
      deviceId,
    };
  } catch (error) {
    console.error('Error getting push notification token:', error);
    return null;
  }
}

/**
 * Send local notification
 */
export async function sendLocalNotification(payload: NotificationPayload): Promise<string | null> {
  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: payload.title,
        body: payload.body,
        data: payload.data || {},
        sound: 'default',
        badge: 1,
      },
      trigger: null, // Send immediately
    });

    return notificationId;
  } catch (error) {
    console.error('Error sending local notification:', error);
    return null;
  }
}

/**
 * Schedule notification for later
 */
export async function scheduleNotification(
  payload: NotificationPayload,
  delaySeconds: number
): Promise<string | null> {
  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: payload.title,
        body: payload.body,
        data: payload.data || {},
        sound: 'default',
        badge: 1,
      },
      trigger: {
        seconds: delaySeconds,
      } as any,
    });

    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
}

/**
 * Cancel notification
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error('Error cancelling notification:', error);
  }
}

/**
 * Cancel all notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error cancelling all notifications:', error);
  }
}

/**
 * Handle notification response
 */
export function handleNotificationResponse(
  callback: (notification: Notifications.Notification) => void
): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    callback(response.notification);
  });

  return () => subscription.remove();
}

/**
 * Handle notification received (while app is in foreground)
 */
export function handleNotificationReceived(
  callback: (notification: Notifications.Notification) => void
): () => void {
  const subscription = Notifications.addNotificationReceivedListener((notification) => {
    callback(notification);
  });

  return () => subscription.remove();
}

/**
 * Send price alert notification
 */
export async function sendPriceAlertNotification(
  coinSymbol: string,
  currentPrice: number,
  targetPrice: number,
  direction: 'above' | 'below'
): Promise<string | null> {
  const directionText = direction === 'above' ? '↑' : '↓';
  const payload: NotificationPayload = {
    title: `${coinSymbol} a atteint votre cible ${directionText}`,
    body: `${coinSymbol} est maintenant à $${currentPrice.toFixed(2)} (cible: $${targetPrice.toFixed(2)})`,
    data: {
      type: 'price_alert',
      coinSymbol,
      currentPrice: currentPrice.toString(),
      targetPrice: targetPrice.toString(),
    },
  };

  return sendLocalNotification(payload);
}

/**
 * Send trading signal notification
 */
export async function sendTradingSignalNotification(
  coinSymbol: string,
  signal: 'buy' | 'sell' | 'hold',
  strength: number
): Promise<string | null> {
  const signalEmoji = signal === 'buy' ? '🟢' : signal === 'sell' ? '🔴' : '🟡';
  const strengthPercent = Math.round(strength * 100);

  const payload: NotificationPayload = {
    title: `Signal ${signal.toUpperCase()} sur ${coinSymbol} ${signalEmoji}`,
    body: `Force du signal: ${strengthPercent}%`,
    data: {
      type: 'trading_signal',
      coinSymbol,
      signal,
      strength: strength.toString(),
    },
  };

  return sendLocalNotification(payload);
}

/**
 * Send market update notification
 */
export async function sendMarketUpdateNotification(
  title: string,
  message: string
): Promise<string | null> {
  const payload: NotificationPayload = {
    title,
    body: message,
    data: {
      type: 'market_update',
    },
  };

  return sendLocalNotification(payload);
}

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
}

/**
 * Check notification permissions
 */
export async function checkNotificationPermissions(): Promise<boolean> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error checking notification permissions:', error);
    return false;
  }
}
