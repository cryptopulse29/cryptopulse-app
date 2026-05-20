/**
 * Alerts Manager Service
 * Manages active alerts and notification history
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Alert {
  id: string;
  coinSymbol: string;
  type: 'price' | 'signal' | 'volume';
  targetValue?: number;
  direction?: 'above' | 'below';
  signal?: 'buy' | 'sell';
  createdAt: number;
  isActive: boolean;
}

export interface NotificationHistory {
  id: string;
  alertId: string;
  coinSymbol: string;
  title: string;
  body: string;
  type: 'price_alert' | 'trading_signal' | 'market_update';
  triggeredAt: number;
  read: boolean;
}

const ALERTS_STORAGE_KEY = '@cryptopulse/alerts';
const NOTIFICATION_HISTORY_KEY = '@cryptopulse/notification_history';
const MAX_HISTORY_ITEMS = 100;

/**
 * Create a new alert
 */
export async function createAlert(alert: Omit<Alert, 'id' | 'createdAt'>): Promise<Alert> {
  try {
    const alerts = await getAlerts();
    const newAlert: Alert = {
      ...alert,
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    };

    alerts.push(newAlert);
    await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));

    return newAlert;
  } catch (error) {
    console.error('Error creating alert:', error);
    throw error;
  }
}

/**
 * Get all alerts
 */
export async function getAlerts(): Promise<Alert[]> {
  try {
    const data = await AsyncStorage.getItem(ALERTS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting alerts:', error);
    return [];
  }
}

/**
 * Get active alerts
 */
export async function getActiveAlerts(): Promise<Alert[]> {
  try {
    const alerts = await getAlerts();
    return alerts.filter((alert) => alert.isActive);
  } catch (error) {
    console.error('Error getting active alerts:', error);
    return [];
  }
}

/**
 * Get alerts for a specific coin
 */
export async function getAlertsForCoin(coinSymbol: string): Promise<Alert[]> {
  try {
    const alerts = await getAlerts();
    return alerts.filter((alert) => alert.coinSymbol === coinSymbol);
  } catch (error) {
    console.error('Error getting alerts for coin:', error);
    return [];
  }
}

/**
 * Update an alert
 */
export async function updateAlert(alertId: string, updates: Partial<Alert>): Promise<Alert | null> {
  try {
    const alerts = await getAlerts();
    const index = alerts.findIndex((alert) => alert.id === alertId);

    if (index === -1) {
      return null;
    }

    alerts[index] = { ...alerts[index], ...updates };
    await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));

    return alerts[index];
  } catch (error) {
    console.error('Error updating alert:', error);
    throw error;
  }
}

/**
 * Delete an alert
 */
export async function deleteAlert(alertId: string): Promise<boolean> {
  try {
    const alerts = await getAlerts();
    const filtered = alerts.filter((alert) => alert.id !== alertId);

    if (filtered.length === alerts.length) {
      return false; // Alert not found
    }

    await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting alert:', error);
    throw error;
  }
}

/**
 * Toggle alert active status
 */
export async function toggleAlert(alertId: string): Promise<Alert | null> {
  try {
    const alerts = await getAlerts();
    const alert = alerts.find((a) => a.id === alertId);

    if (!alert) {
      return null;
    }

    return updateAlert(alertId, { isActive: !alert.isActive });
  } catch (error) {
    console.error('Error toggling alert:', error);
    throw error;
  }
}

/**
 * Add notification to history
 */
export async function addNotificationToHistory(
  notification: Omit<NotificationHistory, 'id' | 'triggeredAt' | 'read'>
): Promise<NotificationHistory> {
  try {
    const history = await getNotificationHistory();
    const newNotification: NotificationHistory = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      triggeredAt: Date.now(),
      read: false,
    };

    history.unshift(newNotification);

    // Keep only the last MAX_HISTORY_ITEMS
    if (history.length > MAX_HISTORY_ITEMS) {
      history.splice(MAX_HISTORY_ITEMS);
    }

    await AsyncStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(history));

    return newNotification;
  } catch (error) {
    console.error('Error adding notification to history:', error);
    throw error;
  }
}

/**
 * Get notification history
 */
export async function getNotificationHistory(): Promise<NotificationHistory[]> {
  try {
    const data = await AsyncStorage.getItem(NOTIFICATION_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting notification history:', error);
    return [];
  }
}

/**
 * Get unread notifications
 */
export async function getUnreadNotifications(): Promise<NotificationHistory[]> {
  try {
    const history = await getNotificationHistory();
    return history.filter((notif) => !notif.read);
  } catch (error) {
    console.error('Error getting unread notifications:', error);
    return [];
  }
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  try {
    const history = await getNotificationHistory();
    const index = history.findIndex((notif) => notif.id === notificationId);

    if (index === -1) {
      return false;
    }

    history[index].read = true;
    await AsyncStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(history));

    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(): Promise<void> {
  try {
    const history = await getNotificationHistory();
    history.forEach((notif) => {
      notif.read = true;
    });

    await AsyncStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
}

/**
 * Clear notification history
 */
export async function clearNotificationHistory(): Promise<void> {
  try {
    await AsyncStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify([]));
  } catch (error) {
    console.error('Error clearing notification history:', error);
    throw error;
  }
}

/**
 * Get statistics
 */
export async function getAlertsStatistics(): Promise<{
  totalAlerts: number;
  activeAlerts: number;
  totalNotifications: number;
  unreadNotifications: number;
}> {
  try {
    const alerts = await getAlerts();
    const activeAlerts = alerts.filter((a) => a.isActive);
    const history = await getNotificationHistory();
    const unreadNotifications = history.filter((n) => !n.read);

    return {
      totalAlerts: alerts.length,
      activeAlerts: activeAlerts.length,
      totalNotifications: history.length,
      unreadNotifications: unreadNotifications.length,
    };
  } catch (error) {
    console.error('Error getting alerts statistics:', error);
    return {
      totalAlerts: 0,
      activeAlerts: 0,
      totalNotifications: 0,
      unreadNotifications: 0,
    };
  }
}
