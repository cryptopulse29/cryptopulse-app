/**
 * Service de Données de Graphique
 * Génère les données de prix pour différentes périodes
 */

export type ChartPeriod = '24h' | '1w' | '1m';

export interface ChartDataPoint {
  timestamp: number;
  price: number;
  time: string;
}

export interface ChartData {
  period: ChartPeriod;
  data: ChartDataPoint[];
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  changePercent: number;
}

class ChartDataService {
  /**
   * Générer les données de graphique pour une période donnée
   */
  generateChartData(symbol: string, basePrice: number, period: ChartPeriod): ChartData {
    const now = Date.now();
    let dataPoints: ChartDataPoint[] = [];
    let intervalMs = 0;
    let pointCount = 0;

    switch (period) {
      case '24h':
        // 24 points (1 par heure)
        intervalMs = 60 * 60 * 1000;
        pointCount = 24;
        break;
      case '1w':
        // 7 points (1 par jour)
        intervalMs = 24 * 60 * 60 * 1000;
        pointCount = 7;
        break;
      case '1m':
        // 30 points (1 par jour)
        intervalMs = 24 * 60 * 60 * 1000;
        pointCount = 30;
        break;
    }

    // Générer les données avec une tendance réaliste
    let currentPrice = basePrice;
    const trend = (Math.random() - 0.5) * 0.02; // Tendance aléatoire

    for (let i = pointCount - 1; i >= 0; i--) {
      const timestamp = now - i * intervalMs;
      const volatility = (Math.random() - 0.5) * 0.05; // ±5% volatilité
      const change = trend + volatility;
      currentPrice = currentPrice * (1 + change);

      dataPoints.push({
        timestamp,
        price: Math.max(currentPrice, basePrice * 0.5), // Minimum 50% du prix de base
        time: this.formatTime(timestamp, period),
      });
    }

    // Calculer les statistiques
    const prices = dataPoints.map(p => p.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    const changePercent = ((currentPrice - basePrice) / basePrice) * 100;

    return {
      period,
      data: dataPoints,
      minPrice,
      maxPrice,
      avgPrice,
      changePercent,
    };
  }

  /**
   * Formater le temps selon la période
   */
  private formatTime(timestamp: number, period: ChartPeriod): string {
    const date = new Date(timestamp);

    switch (period) {
      case '24h':
        return date.getHours().toString().padStart(2, '0') + ':00';
      case '1w':
        return ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'][date.getDay()];
      case '1m':
        return date.getDate().toString();
    }
  }

  /**
   * Obtenir les données normalisées pour le graphique (0-100)
   */
  getNormalizedData(chartData: ChartData): number[] {
    const { data, minPrice, maxPrice } = chartData;
    const range = maxPrice - minPrice || 1;

    return data.map(point => {
      return ((point.price - minPrice) / range) * 100;
    });
  }

  /**
   * Obtenir la couleur du graphique selon la tendance
   */
  getChartColor(changePercent: number): string {
    if (changePercent > 0) return '#00D9FF'; // Cyan (haussier)
    if (changePercent < 0) return '#FF6B6B'; // Rouge (baissier)
    return '#9CA3AF'; // Gris (neutre)
  }
}

export const chartDataService = new ChartDataService();
