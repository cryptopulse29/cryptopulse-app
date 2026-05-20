/**
 * Service de Mise à Jour en Temps Réel des Prix
 * Simule les fluctuations de prix et les mises à jour dynamiques
 */

export interface PriceUpdate {
  symbol: string;
  price: number;
  previousPrice: number;
  change24h: number;
  changePercent24h: number;
  isUp: boolean;
  timestamp: number;
  volume24h: number;
  marketCap: number;
  score: number;
  scoreChange: number; // Changement du score depuis la dernière mise à jour
}

export interface PriceAnimationState {
  isAnimating: boolean;
  animationDirection: 'up' | 'down' | 'neutral';
  animationIntensity: number; // 0-1, intensité de l'animation
}

class RealtimePriceService {
  private priceUpdates: Map<string, PriceUpdate> = new Map();
  private animationStates: Map<string, PriceAnimationState> = new Map();
  private updateIntervals: Map<string, any> = new Map();
  private subscribers: Set<(update: PriceUpdate) => void> = new Set();
  private animationSubscribers: Set<(symbol: string, state: PriceAnimationState) => void> = new Set();

  /**
   * Initialiser une pièce avec un prix de base
   */
  initializeCoin(symbol: string, basePrice: number, score: number = 50) {
    const priceUpdate: PriceUpdate = {
      symbol,
      price: basePrice,
      previousPrice: basePrice,
      change24h: 0,
      changePercent24h: 0,
      isUp: false,
      timestamp: Date.now(),
      volume24h: Math.random() * 1000000000,
      marketCap: basePrice * Math.random() * 100000000,
      score,
      scoreChange: 0,
    };

    this.priceUpdates.set(symbol, priceUpdate);
    this.animationStates.set(symbol, {
      isAnimating: false,
      animationDirection: 'neutral',
      animationIntensity: 0,
    });
  }

  /**
   * Démarrer les mises à jour en temps réel pour une pièce
   */
  startRealtimeUpdates(symbol: string, updateInterval: number = 2000) {
    if (this.updateIntervals.has(symbol)) {
      return; // Déjà en cours
    }

    const interval = setInterval(() => {
      this.updatePrice(symbol);
    }, updateInterval);

    this.updateIntervals.set(symbol, interval);
  }

  /**
   * Arrêter les mises à jour en temps réel
   */
  stopRealtimeUpdates(symbol: string) {
    const interval = this.updateIntervals.get(symbol);
    if (interval) {
      clearInterval(interval);
      this.updateIntervals.delete(symbol);
    }
  }

  /**
   * Mettre à jour le prix d'une pièce avec fluctuation réaliste
   */
  private updatePrice(symbol: string) {
    const current = this.priceUpdates.get(symbol);
    if (!current) return;

    // Générer une fluctuation réaliste (entre -2% et +2%)
    const volatility = 0.02;
    const changePercent = (Math.random() - 0.5) * 2 * volatility;
    const newPrice = current.price * (1 + changePercent);

    // Mettre à jour le score avec une légère variation
    const scoreChangePercent = (Math.random() - 0.5) * 0.1; // ±5% du score
    const newScore = Math.max(0, Math.min(100, current.score + scoreChangePercent));
    const scoreChange = newScore - current.score;

    // Calculer les changements
    const change24h = newPrice - current.previousPrice;
    const changePercent24h = (change24h / current.previousPrice) * 100;
    const isUp = change24h >= 0;

    // Mettre à jour le volume et la cap
    const volumeChange = (Math.random() - 0.5) * 0.1; // ±5%
    const newVolume = Math.max(0, current.volume24h * (1 + volumeChange));
    const newMarketCap = newPrice * Math.random() * 100000000;

    const updatedPrice: PriceUpdate = {
      symbol,
      price: newPrice,
      previousPrice: current.previousPrice,
      change24h,
      changePercent24h,
      isUp,
      timestamp: Date.now(),
      volume24h: newVolume,
      marketCap: newMarketCap,
      score: newScore,
      scoreChange,
    };

    this.priceUpdates.set(symbol, updatedPrice);

    // Mettre à jour l'état d'animation
    const animationState: PriceAnimationState = {
      isAnimating: true,
      animationDirection: isUp ? 'up' : scoreChange > 0 ? 'up' : 'down',
      animationIntensity: Math.abs(changePercent) / volatility, // Normaliser entre 0 et 1
    };

    this.animationStates.set(symbol, animationState);

    // Notifier les abonnés
    this.subscribers.forEach(callback => callback(updatedPrice));
    this.animationSubscribers.forEach(callback => callback(symbol, animationState));

    // Arrêter l'animation après 500ms
    setTimeout(() => {
      this.animationStates.set(symbol, {
        isAnimating: false,
        animationDirection: 'neutral',
        animationIntensity: 0,
      });
      this.animationSubscribers.forEach(callback => callback(symbol, {
        isAnimating: false,
        animationDirection: 'neutral',
        animationIntensity: 0,
      }));
    }, 500);
  }

  /**
   * Obtenir le prix actuel d'une pièce
   */
  getPrice(symbol: string): PriceUpdate | undefined {
    return this.priceUpdates.get(symbol);
  }

  /**
   * Obtenir l'état d'animation d'une pièce
   */
  getAnimationState(symbol: string): PriceAnimationState {
    return this.animationStates.get(symbol) || {
      isAnimating: false,
      animationDirection: 'neutral',
      animationIntensity: 0,
    };
  }

  /**
   * S'abonner aux mises à jour de prix
   */
  subscribe(callback: (update: PriceUpdate) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * S'abonner aux mises à jour d'animation
   */
  subscribeToAnimation(callback: (symbol: string, state: PriceAnimationState) => void): () => void {
    this.animationSubscribers.add(callback);
    return () => this.animationSubscribers.delete(callback);
  }

  /**
   * Obtenir tous les prix
   */
  getAllPrices(): PriceUpdate[] {
    return Array.from(this.priceUpdates.values());
  }

  /**
   * Nettoyer tous les intervalles
   */
  cleanup() {
    this.updateIntervals.forEach(interval => clearInterval(interval));
    this.updateIntervals.clear();
    this.subscribers.clear();
    this.animationSubscribers.clear();
  }
}

export const realtimePriceService = new RealtimePriceService();
