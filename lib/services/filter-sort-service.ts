/**
 * Service de Filtrage et Tri
 * Gère le filtrage et le tri des cryptomonnaies
 */

import { CoinScore } from './analysis';

export type SortBy = 'price' | 'score' | 'volume' | 'change24h' | 'name';
export type SortOrder = 'asc' | 'desc';

export interface FilterSortOptions {
  sortBy: SortBy;
  sortOrder: SortOrder;
  searchQuery: string;
  onlyFavorites: boolean;
  favoriteIds: Set<number>;
}

export class FilterSortService {
  /**
   * Filtrer et trier les coins
   */
  static filterAndSort(
    coins: CoinScore[],
    options: FilterSortOptions
  ): CoinScore[] {
    let filtered = coins;

    // Filtrer par recherche
    if (options.searchQuery.trim()) {
      const query = options.searchQuery.toLowerCase();
      filtered = filtered.filter(
        coin =>
          coin.symbol.toLowerCase().includes(query) ||
          coin.name.toLowerCase().includes(query)
      );
    }

    // Filtrer les favoris
    if (options.onlyFavorites) {
      filtered = filtered.filter(coin => options.favoriteIds.has(coin.id));
    }

    // Trier
    filtered.sort((a, b) => {
      let aValue: number | string;
      let bValue: number | string;

      switch (options.sortBy) {
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'score':
          aValue = a.score;
          bValue = b.score;
          break;
        case 'volume':
          aValue = a.volume24h;
          bValue = b.volume24h;
          break;
        case 'change24h':
          aValue = a.change24h;
          bValue = b.change24h;
          break;
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        default:
          aValue = a.score;
          bValue = b.score;
      }

      if (aValue < bValue) {
        return options.sortOrder === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return options.sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filtered;
  }

  /**
   * Obtenir les coins favoris en premier
   */
  static prioritizeFavorites(
    coins: CoinScore[],
    favoriteIds: Set<number>
  ): CoinScore[] {
    const favorites = coins.filter(coin => favoriteIds.has(coin.id));
    const others = coins.filter(coin => !favoriteIds.has(coin.id));
    return [...favorites, ...others];
  }

  /**
   * Grouper les coins par catégorie
   */
  static groupByTrend(coins: CoinScore[]): Record<string, CoinScore[]> {
    const grouped: Record<string, CoinScore[]> = {
      bullish: [],
      neutral: [],
      bearish: [],
    };

    coins.forEach(coin => {
      grouped[coin.trend].push(coin);
    });

    return grouped;
  }

  /**
   * Obtenir les statistiques de filtrage
   */
  static getStats(coins: CoinScore[]): {
    totalCoins: number;
    bullishCount: number;
    bearishCount: number;
    neutralCount: number;
    avgScore: number;
  } {
    return {
      totalCoins: coins.length,
      bullishCount: coins.filter(c => c.trend === 'bullish').length,
      bearishCount: coins.filter(c => c.trend === 'bearish').length,
      neutralCount: coins.filter(c => c.trend === 'neutral').length,
      avgScore: coins.reduce((sum, c) => sum + c.score, 0) / coins.length,
    };
  }
}
