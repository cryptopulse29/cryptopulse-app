/**
 * Service de Portefeuille
 * Gère les positions et le suivi du portefeuille
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PortfolioPosition {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  buyPrice: number;
  buyDate: number;
  currentPrice: number;
  notes?: string;
}

export interface PortfolioStats {
  totalInvested: number;
  totalValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  bestPerformer: PortfolioPosition | null;
  worstPerformer: PortfolioPosition | null;
  positions: PortfolioPosition[];
}

class PortfolioService {
  private positions: Map<string, PortfolioPosition> = new Map();
  private storageKey = 'portfolio_positions';

  /**
   * Initialiser le service
   */
  async initialize(): Promise<void> {
    await this.loadPositions();
  }

  /**
   * Ajouter une position
   */
  async addPosition(
    symbol: string,
    name: string,
    quantity: number,
    buyPrice: number,
    notes?: string
  ): Promise<PortfolioPosition> {
    const id = `${symbol}_${Date.now()}`;
    const position: PortfolioPosition = {
      id,
      symbol,
      name,
      quantity,
      buyPrice,
      buyDate: Date.now(),
      currentPrice: buyPrice,
      notes,
    };

    this.positions.set(id, position);
    await this.savePositions();

    return position;
  }

  /**
   * Mettre à jour une position
   */
  async updatePosition(
    id: string,
    updates: Partial<PortfolioPosition>
  ): Promise<PortfolioPosition | null> {
    const position = this.positions.get(id);
    if (!position) return null;

    const updated = { ...position, ...updates, id };
    this.positions.set(id, updated);
    await this.savePositions();

    return updated;
  }

  /**
   * Supprimer une position
   */
  async removePosition(id: string): Promise<boolean> {
    if (this.positions.has(id)) {
      this.positions.delete(id);
      await this.savePositions();
      return true;
    }
    return false;
  }

  /**
   * Obtenir toutes les positions
   */
  getPositions(): PortfolioPosition[] {
    return Array.from(this.positions.values());
  }

  /**
   * Obtenir une position
   */
  getPosition(id: string): PortfolioPosition | null {
    return this.positions.get(id) || null;
  }

  /**
   * Obtenir les positions par symbole
   */
  getPositionsBySymbol(symbol: string): PortfolioPosition[] {
    return Array.from(this.positions.values()).filter(p => p.symbol === symbol);
  }

  /**
   * Mettre à jour les prix actuels
   */
  async updateCurrentPrices(priceMap: Record<string, number>): Promise<void> {
    for (const position of this.positions.values()) {
      if (priceMap[position.symbol]) {
        position.currentPrice = priceMap[position.symbol];
      }
    }
    await this.savePositions();
  }

  /**
   * Calculer les statistiques du portefeuille
   */
  calculateStats(): PortfolioStats {
    const positions = this.getPositions();

    let totalInvested = 0;
    let totalValue = 0;
    let bestPerformer: PortfolioPosition | null = null;
    let worstPerformer: PortfolioPosition | null = null;
    let bestGainPercent = -Infinity;
    let worstGainPercent = Infinity;

    for (const position of positions) {
      const invested = position.quantity * position.buyPrice;
      const value = position.quantity * position.currentPrice;
      const gainPercent = ((position.currentPrice - position.buyPrice) / position.buyPrice) * 100;

      totalInvested += invested;
      totalValue += value;

      if (gainPercent > bestGainPercent) {
        bestGainPercent = gainPercent;
        bestPerformer = position;
      }

      if (gainPercent < worstGainPercent) {
        worstGainPercent = gainPercent;
        worstPerformer = position;
      }
    }

    const totalGainLoss = totalValue - totalInvested;
    const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

    return {
      totalInvested,
      totalValue,
      totalGainLoss,
      totalGainLossPercent,
      bestPerformer,
      worstPerformer,
      positions,
    };
  }

  /**
   * Obtenir la répartition du portefeuille
   */
  getPortfolioAllocation(): Record<string, { symbol: string; value: number; percent: number }> {
    const stats = this.calculateStats();
    const allocation: Record<string, { symbol: string; value: number; percent: number }> = {};

    for (const position of stats.positions) {
      const value = position.quantity * position.currentPrice;
      const percent = stats.totalValue > 0 ? (value / stats.totalValue) * 100 : 0;

      allocation[position.symbol] = {
        symbol: position.symbol,
        value,
        percent,
      };
    }

    return allocation;
  }

  /**
   * Obtenir le gain/perte par position
   */
  getPositionPerformance(id: string): {
    gainLoss: number;
    gainLossPercent: number;
  } | null {
    const position = this.positions.get(id);
    if (!position) return null;

    const gainLoss = position.quantity * (position.currentPrice - position.buyPrice);
    const gainLossPercent =
      ((position.currentPrice - position.buyPrice) / position.buyPrice) * 100;

    return { gainLoss, gainLossPercent };
  }

  /**
   * Vider le portefeuille
   */
  async clear(): Promise<void> {
    this.positions.clear();
    await this.savePositions();
  }

  /**
   * Sauvegarder les positions
   */
  private async savePositions(): Promise<void> {
    try {
      const data = Array.from(this.positions.entries());
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du portefeuille:', error);
    }
  }

  /**
   * Charger les positions
   */
  private async loadPositions(): Promise<void> {
    try {
      const data = await AsyncStorage.getItem(this.storageKey);
      if (data) {
        const entries = JSON.parse(data);
        this.positions = new Map(entries);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du portefeuille:', error);
    }
  }
}

export const portfolioService = new PortfolioService();
