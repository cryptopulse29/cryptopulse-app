/**
 * Service d'Alertes de Prix
 * Gère les alertes de prix pour les cryptomonnaies
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PriceAlert {
  id: string;
  symbol: string;
  name: string;
  targetPrice: number;
  alertType: 'above' | 'below'; // Au-dessus ou en-dessous du prix cible
  currentPrice: number;
  createdAt: number;
  triggered: boolean;
  triggeredAt?: number;
}

const PRICE_ALERTS_KEY = 'cryptopulse_price_alerts';

class PriceAlertsService {
  private alerts: Map<string, PriceAlert> = new Map();
  private subscribers: Set<(alerts: PriceAlert[]) => void> = new Set();
  private isInitialized = false;

  /**
   * Initialiser le service en chargeant les alertes depuis AsyncStorage
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const stored = await AsyncStorage.getItem(PRICE_ALERTS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as PriceAlert[];
        this.alerts.clear();
        parsed.forEach(alert => {
          this.alerts.set(alert.id, alert);
        });
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Erreur lors du chargement des alertes:', error);
      this.isInitialized = true;
    }
  }

  /**
   * Créer une nouvelle alerte de prix
   */
  async createAlert(
    symbol: string,
    name: string,
    targetPrice: number,
    alertType: 'above' | 'below',
    currentPrice: number
  ): Promise<PriceAlert> {
    const alert: PriceAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      symbol,
      name,
      targetPrice,
      alertType,
      currentPrice,
      createdAt: Date.now(),
      triggered: false,
    };

    this.alerts.set(alert.id, alert);
    await this.persist();
    this.notifySubscribers();
    return alert;
  }

  /**
   * Supprimer une alerte
   */
  async deleteAlert(id: string): Promise<void> {
    this.alerts.delete(id);
    await this.persist();
    this.notifySubscribers();
  }

  /**
   * Mettre à jour le prix actuel et vérifier les alertes
   */
  async updatePrice(symbol: string, currentPrice: number): Promise<PriceAlert[]> {
    const triggeredAlerts: PriceAlert[] = [];

    for (const alert of this.alerts.values()) {
      if (alert.symbol === symbol && !alert.triggered) {
        const shouldTrigger =
          (alert.alertType === 'above' && currentPrice >= alert.targetPrice) ||
          (alert.alertType === 'below' && currentPrice <= alert.targetPrice);

        if (shouldTrigger) {
          alert.triggered = true;
          alert.triggeredAt = Date.now();
          triggeredAlerts.push(alert);
        }
      }
      // Mettre à jour le prix actuel
      if (alert.symbol === symbol) {
        alert.currentPrice = currentPrice;
      }
    }

    if (triggeredAlerts.length > 0) {
      await this.persist();
      this.notifySubscribers();
    }

    return triggeredAlerts;
  }

  /**
   * Obtenir toutes les alertes
   */
  getAlerts(): PriceAlert[] {
    return Array.from(this.alerts.values());
  }

  /**
   * Obtenir les alertes non déclenchées
   */
  getActiveAlerts(): PriceAlert[] {
    return Array.from(this.alerts.values()).filter(a => !a.triggered);
  }

  /**
   * Obtenir les alertes déclenchées
   */
  getTriggeredAlerts(): PriceAlert[] {
    return Array.from(this.alerts.values()).filter(a => a.triggered);
  }

  /**
   * Réinitialiser une alerte (la marquer comme non déclenchée)
   */
  async resetAlert(id: string): Promise<void> {
    const alert = this.alerts.get(id);
    if (alert) {
      alert.triggered = false;
      alert.triggeredAt = undefined;
      await this.persist();
      this.notifySubscribers();
    }
  }

  /**
   * S'abonner aux changements d'alertes
   */
  subscribe(callback: (alerts: PriceAlert[]) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Notifier les abonnés
   */
  private notifySubscribers(): void {
    const alerts = this.getAlerts();
    this.subscribers.forEach(callback => callback(alerts));
  }

  /**
   * Persister les alertes dans AsyncStorage
   */
  private async persist(): Promise<void> {
    try {
      const alerts = Array.from(this.alerts.values());
      await AsyncStorage.setItem(PRICE_ALERTS_KEY, JSON.stringify(alerts));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des alertes:', error);
    }
  }

  /**
   * Nettoyer le service
   */
  async clear(): Promise<void> {
    this.alerts.clear();
    this.subscribers.clear();
    try {
      await AsyncStorage.removeItem(PRICE_ALERTS_KEY);
    } catch (error) {
      console.error('Erreur lors de la suppression des alertes:', error);
    }
  }
}

export const priceAlertsService = new PriceAlertsService();
