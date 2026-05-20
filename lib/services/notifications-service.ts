/**
 * Service de Notifications Push
 * Gère les notifications locales et push
 */

import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  sound?: boolean;
  badge?: number;
}

export interface ScheduledNotification {
  id: string;
  trigger: Notifications.NotificationTriggerInput;
  content: Notifications.NotificationContentInput;
  createdAt: number;
}

class NotificationsService {
  private notificationListener: Notifications.Subscription | null = null;
  private responseListener: Notifications.Subscription | null = null;
  private scheduledNotifications: Map<string, ScheduledNotification> = new Map();

  /**
   * Initialiser le service de notifications
   */
  async initialize(): Promise<void> {
    try {
      // Configurer le comportement des notifications
      await Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });

      // Charger les notifications planifiées
      await this.loadScheduledNotifications();

      console.log('Service de notifications initialisé');
    } catch (error) {
      console.error('Erreur lors de l\'initialisation des notifications:', error);
    }
  }

  /**
   * Demander les permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Erreur lors de la demande de permissions:', error);
      return false;
    }
  }

  /**
   * Envoyer une notification locale immédiate
   */
  async sendLocalNotification(payload: NotificationPayload): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
          sound: payload.sound !== false ? 'default' : undefined,
          badge: payload.badge || 1,
        },
        trigger: null, // Immédiat
      });

      console.log('Notification envoyée:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la notification:', error);
      return null;
    }
  }

  /**
   * Planifier une notification pour plus tard
   */
  async scheduleNotification(
    id: string,
    payload: NotificationPayload,
    trigger: Notifications.NotificationTriggerInput
  ): Promise<boolean> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
          sound: payload.sound !== false ? 'default' : undefined,
          badge: payload.badge || 1,
        },
        trigger,
      });

      // Sauvegarder la notification planifiée
      const scheduled: ScheduledNotification = {
        id,
        trigger,
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
        },
        createdAt: Date.now(),
      };

      this.scheduledNotifications.set(id, scheduled);
      await this.saveScheduledNotifications();

      console.log('Notification planifiée:', id);
      return true;
    } catch (error) {
      console.error('Erreur lors de la planification de la notification:', error);
      return false;
    }
  }

  /**
   * Annuler une notification planifiée
   */
  async cancelNotification(id: string): Promise<boolean> {
    try {
      const scheduled = this.scheduledNotifications.get(id);
      if (scheduled) {
        await Notifications.cancelScheduledNotificationAsync(id);
        this.scheduledNotifications.delete(id);
        await this.saveScheduledNotifications();
        console.log('Notification annulée:', id);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur lors de l\'annulation de la notification:', error);
      return false;
    }
  }

  /**
   * Annuler toutes les notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      this.scheduledNotifications.clear();
      await this.saveScheduledNotifications();
      console.log('Toutes les notifications annulées');
    } catch (error) {
      console.error('Erreur lors de l\'annulation des notifications:', error);
    }
  }

  /**
   * Écouter les notifications reçues
   */
  onNotificationReceived(callback: (notification: Notifications.Notification) => void): void {
    this.notificationListener = Notifications.addNotificationReceivedListener(callback);
  }

  /**
   * Écouter les réponses aux notifications
   */
  onNotificationResponse(
    callback: (response: Notifications.NotificationResponse) => void
  ): void {
    this.responseListener = Notifications.addNotificationResponseReceivedListener(callback);
  }

  /**
   * Arrêter d'écouter les notifications
   */
  removeListeners(): void {
    if (this.notificationListener) {
      this.notificationListener.remove();
    }
    if (this.responseListener) {
      this.responseListener.remove();
    }
  }

  /**
   * Obtenir les notifications planifiées
   */
  getScheduledNotifications(): ScheduledNotification[] {
    return Array.from(this.scheduledNotifications.values());
  }

  /**
   * Sauvegarder les notifications planifiées
   */
  private async saveScheduledNotifications(): Promise<void> {
    try {
      const data = Array.from(this.scheduledNotifications.entries());
      await AsyncStorage.setItem('scheduled_notifications', JSON.stringify(data));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des notifications:', error);
    }
  }

  /**
   * Charger les notifications planifiées
   */
  private async loadScheduledNotifications(): Promise<void> {
    try {
      const data = await AsyncStorage.getItem('scheduled_notifications');
      if (data) {
        const entries = JSON.parse(data);
        this.scheduledNotifications = new Map(entries);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
    }
  }

  /**
   * Créer une notification d'alerte de prix
   */
  async notifyPriceAlert(symbol: string, price: number, type: 'above' | 'below'): Promise<void> {
    const message =
      type === 'above'
        ? `${symbol} a dépassé $${price.toFixed(2)} 📈`
        : `${symbol} est tombé en dessous de $${price.toFixed(2)} 📉`;

    await this.sendLocalNotification({
      title: `Alerte de Prix - ${symbol}`,
      body: message,
      data: { type: 'price_alert', symbol, price: price.toString() },
      sound: true,
      badge: 1,
    });
  }

  /**
   * Créer une notification de signal de trading
   */
  async notifyTradingSignal(symbol: string, signal: string): Promise<void> {
    const emoji =
      signal === 'strong_buy'
        ? '🚀'
        : signal === 'buy'
          ? '📈'
          : signal === 'sell'
            ? '📉'
            : signal === 'strong_sell'
              ? '🔴'
              : '➡️';

    await this.sendLocalNotification({
      title: `Signal de Trading - ${symbol}`,
      body: `${emoji} ${signal.toUpperCase()}`,
      data: { type: 'trading_signal', symbol, signal },
      sound: true,
      badge: 1,
    });
  }

  /**
   * Créer une notification de portefeuille
   */
  async notifyPortfolioUpdate(change: number, changePercent: number): Promise<void> {
    const emoji = change > 0 ? '📈' : '📉';
    const message = `Votre portefeuille a ${change > 0 ? 'augmenté' : 'diminué'} de $${Math.abs(change).toFixed(2)} (${changePercent > 0 ? '+' : ''}${changePercent.toFixed(2)}%)`;

    await this.sendLocalNotification({
      title: `${emoji} Mise à jour du Portefeuille`,
      body: message,
      data: { type: 'portfolio_update', change: change.toString(), changePercent: changePercent.toString() },
      sound: true,
      badge: 1,
    });
  }
}

export const notificationsService = new NotificationsService();
