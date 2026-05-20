/**
 * Service de Prédiction de Prix ML Basique
 * Utilise des modèles simples pour prédire les mouvements de prix
 */

export interface PricePrediction {
  nextHour: number;
  next24h: number;
  next7d: number;
  confidence: number; // 0-100
  trend: 'bullish' | 'bearish' | 'neutral';
  signals: string[];
}

class PricePredictionService {
  /**
   * Prédire le prix futur basé sur l'historique
   */
  predictPrice(prices: number[], currentPrice: number): PricePrediction {
    if (prices.length < 2) {
      return this.getNeutralPrediction(currentPrice);
    }

    // Calculer les tendances
    const trend = this.calculateTrend(prices);
    const momentum = this.calculateMomentum(prices);
    const volatility = this.calculateVolatility(prices);
    const rsi = this.calculateRSI(prices);

    // Générer les prédictions
    const nextHour = this.predictNextPrice(prices, currentPrice, 1);
    const next24h = this.predictNextPrice(prices, currentPrice, 24);
    const next7d = this.predictNextPrice(prices, currentPrice, 168);

    // Calculer la confiance
    const confidence = this.calculateConfidence(momentum, volatility, rsi);

    // Générer les signaux
    const signals = this.generateSignals(trend, momentum, rsi, volatility);

    return {
      nextHour,
      next24h,
      next7d,
      confidence,
      trend,
      signals,
    };
  }

  /**
   * Calculer la tendance générale
   */
  private calculateTrend(prices: number[]): 'bullish' | 'bearish' | 'neutral' {
    if (prices.length < 3) return 'neutral';

    const recent = prices.slice(-10);
    const older = prices.slice(-20, -10);

    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;

    const change = ((recentAvg - olderAvg) / olderAvg) * 100;

    if (change > 2) return 'bullish';
    if (change < -2) return 'bearish';
    return 'neutral';
  }

  /**
   * Calculer le momentum
   */
  private calculateMomentum(prices: number[]): number {
    if (prices.length < 2) return 0;

    const recent = prices.slice(-5);
    const changes = [];
    for (let i = 1; i < recent.length; i++) {
      changes.push((recent[i] - recent[i - 1]) / recent[i - 1]);
    }

    return changes.reduce((a, b) => a + b, 0) / changes.length;
  }

  /**
   * Calculer la volatilité
   */
  private calculateVolatility(prices: number[]): number {
    if (prices.length < 2) return 0;

    const changes = [];
    for (let i = 1; i < prices.length; i++) {
      changes.push(Math.abs((prices[i] - prices[i - 1]) / prices[i - 1]));
    }

    const avg = changes.reduce((a, b) => a + b, 0) / changes.length;
    const variance = changes.reduce((sum, change) => sum + Math.pow(change - avg, 2), 0) / changes.length;

    return Math.sqrt(variance);
  }

  /**
   * Calculer le RSI
   */
  private calculateRSI(prices: number[], period: number = 14): number {
    if (prices.length < period + 1) return 50;

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const change = prices[prices.length - period + i] - prices[prices.length - period + i - 1];
      if (change > 0) gains += change;
      else losses += Math.abs(change);
    }

    const avgGain = gains / period;
    const avgLoss = losses / period;

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);

    return Math.min(100, Math.max(0, rsi));
  }

  /**
   * Prédire le prochain prix
   */
  private predictNextPrice(prices: number[], currentPrice: number, periods: number): number {
    if (prices.length < 2) return currentPrice;

    // Utiliser une régression linéaire simple
    const n = Math.min(20, prices.length);
    const recentPrices = prices.slice(-n);

    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += recentPrices[i];
      sumXY += i * recentPrices[i];
      sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Prédire le prix futur
    const predictedPrice = intercept + slope * (n + periods);

    // Ajouter une limite de variation réaliste (max ±10%)
    const maxChange = currentPrice * 0.1;
    const minPrice = currentPrice - maxChange;
    const maxPrice = currentPrice + maxChange;

    return Math.max(minPrice, Math.min(maxPrice, predictedPrice));
  }

  /**
   * Calculer la confiance de la prédiction
   */
  private calculateConfidence(momentum: number, volatility: number, rsi: number): number {
    let confidence = 50;

    // Ajouter de la confiance si le momentum est fort
    if (Math.abs(momentum) > 0.02) confidence += 15;

    // Réduire la confiance si la volatilité est élevée
    if (volatility > 0.05) confidence -= 20;
    else if (volatility < 0.02) confidence += 10;

    // Ajouter de la confiance si RSI est extrême
    if (rsi < 30 || rsi > 70) confidence += 10;

    return Math.max(20, Math.min(95, confidence));
  }

  /**
   * Générer les signaux de trading
   */
  private generateSignals(
    trend: string,
    momentum: number,
    rsi: number,
    volatility: number
  ): string[] {
    const signals: string[] = [];

    // Signaux de tendance
    if (trend === 'bullish') signals.push('📈 Tendance haussière');
    else if (trend === 'bearish') signals.push('📉 Tendance baissière');
    else signals.push('➡️ Tendance neutre');

    // Signaux de momentum
    if (momentum > 0.03) signals.push('🚀 Momentum fort');
    else if (momentum < -0.03) signals.push('⬇️ Momentum faible');

    // Signaux RSI
    if (rsi < 30) signals.push('🟢 Survendu - Opportunité d\'achat');
    else if (rsi > 70) signals.push('🔴 Suracheté - Attention');

    // Signaux de volatilité
    if (volatility > 0.08) signals.push('⚠️ Volatilité très élevée');
    else if (volatility < 0.01) signals.push('😴 Marché calme');

    return signals;
  }

  /**
   * Obtenir une prédiction neutre
   */
  private getNeutralPrediction(currentPrice: number): PricePrediction {
    return {
      nextHour: currentPrice,
      next24h: currentPrice,
      next7d: currentPrice,
      confidence: 30,
      trend: 'neutral',
      signals: ['📊 Données insuffisantes pour la prédiction'],
    };
  }
}

export const pricePredictionService = new PricePredictionService();
