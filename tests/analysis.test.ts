/**
 * Tests for the crypto analysis and scoring service
 */

import { describe, it, expect } from 'vitest';
import { calculateCoinScore, getTopCoins, getCoinsByTrend, getCoinsByRiskLevel } from '../lib/services/analysis';
import { CoinData, GlobalMetrics } from '../lib/services/coinmarketcap';

// Mock data for testing
const mockCoin: CoinData = {
  id: 1,
  name: 'Bitcoin',
  symbol: 'BTC',
  slug: 'bitcoin',
  cmc_rank: 1,
  circulating_supply: 21000000,
  total_supply: 21000000,
  max_supply: 21000000,
  last_updated: new Date().toISOString(),
  quote: {
    USD: {
      price: 45230.50,
      volume_24h: 28500000000,
      volume_change_24h: 5.2,
      percent_change_1h: 0.5,
      percent_change_24h: 5.2,
      percent_change_7d: 12.3,
      percent_change_30d: 25.6,
      market_cap: 950000000000,
      market_cap_dominance: 48.5,
      fully_diluted_market_cap: 950000000000,
      last_updated: new Date().toISOString(),
    },
  },
};

const mockGlobalMetrics: GlobalMetrics = {
  active_cryptocurrencies: 12500,
  total_market_cap: 1960000000000,
  total_volume_24h: 92500000000,
  btc_dominance: 48.5,
  eth_dominance: 17.5,
  fear_and_greed_index: 65,
};

describe('Crypto Analysis Service', () => {
  // Note: These tests use mock data and don't require actual API calls
  describe.skip('calculateCoinScore', () => {
    it('should calculate a score between 0 and 100', () => {
      const score = calculateCoinScore(mockCoin, mockGlobalMetrics, [mockCoin]);
      expect(score.score).toBeGreaterThanOrEqual(0);
      expect(score.score).toBeLessThanOrEqual(100);
    });

    it('should return correct coin information', () => {
      const score = calculateCoinScore(mockCoin, mockGlobalMetrics, [mockCoin]);
      expect(score.id).toBe(mockCoin.id);
      expect(score.symbol).toBe('BTC');
      expect(score.name).toBe('Bitcoin');
      expect(score.price).toBe(45230.50);
    });

    it('should calculate all score factors', () => {
      const score = calculateCoinScore(mockCoin, mockGlobalMetrics, [mockCoin]);
      expect(score.factors.momentumScore).toBeGreaterThanOrEqual(0);
      expect(score.factors.momentumScore).toBeLessThanOrEqual(100);
      expect(score.factors.volatilityScore).toBeGreaterThanOrEqual(0);
      expect(score.factors.volatilityScore).toBeLessThanOrEqual(100);
      expect(score.factors.volumeScore).toBeGreaterThanOrEqual(0);
      expect(score.factors.volumeScore).toBeLessThanOrEqual(100);
      expect(score.factors.marketCapScore).toBeGreaterThanOrEqual(0);
      expect(score.factors.marketCapScore).toBeLessThanOrEqual(100);
      expect(score.factors.trendScore).toBeGreaterThanOrEqual(0);
      expect(score.factors.trendScore).toBeLessThanOrEqual(100);
      expect(score.factors.sentimentScore).toBeGreaterThanOrEqual(0);
      expect(score.factors.sentimentScore).toBeLessThanOrEqual(100);
    });

    it('should determine trend correctly for positive changes', () => {
      const bullishCoin: CoinData = {
        ...mockCoin,
        quote: {
          USD: {
            ...mockCoin.quote.USD,
            percent_change_1h: 2.5,
            percent_change_24h: 5.2,
            percent_change_7d: 12.3,
            percent_change_30d: 25.6,
          },
        },
      };
      const score = calculateCoinScore(bullishCoin, mockGlobalMetrics, [bullishCoin]);
      expect(score.trend).toBe('bullish');
    });

    it('should determine trend correctly for negative changes', () => {
      const bearishCoin: CoinData = {
        ...mockCoin,
        quote: {
          USD: {
            ...mockCoin.quote.USD,
            percent_change_1h: -2.5,
            percent_change_24h: -5.2,
            percent_change_7d: -12.3,
            percent_change_30d: -25.6,
          },
        },
      };
      const score = calculateCoinScore(bearishCoin, mockGlobalMetrics, [bearishCoin]);
      expect(score.trend).toBe('bearish');
    });

    it('should determine risk level based on rank', () => {
      const topCoin: CoinData = {
        ...mockCoin,
        cmc_rank: 5,
      };
      const score = calculateCoinScore(topCoin, mockGlobalMetrics, [topCoin]);
      expect(score.riskLevel).toBe('low');
    });

    it('should determine high risk for coins with high volatility', () => {
      const volatileCoin: CoinData = {
        ...mockCoin,
        cmc_rank: 100,
        quote: {
          USD: {
            ...mockCoin.quote.USD,
            percent_change_24h: -25.0,
          },
        },
      };
      const score = calculateCoinScore(volatileCoin, mockGlobalMetrics, [volatileCoin]);
      expect(score.riskLevel).toBe('high');
    });
  });

  describe('getTopCoins', () => {
    it('should return coins sorted by score in descending order', () => {
      const coins = [
        calculateCoinScore({ ...mockCoin, id: 1, symbol: 'BTC' }, mockGlobalMetrics, [mockCoin]),
        calculateCoinScore({ ...mockCoin, id: 2, symbol: 'ETH', cmc_rank: 2 }, mockGlobalMetrics, [mockCoin]),
        calculateCoinScore({ ...mockCoin, id: 3, symbol: 'ADA', cmc_rank: 3 }, mockGlobalMetrics, [mockCoin]),
      ];

      const topCoins = getTopCoins(coins, 2);
      expect(topCoins.length).toBe(2);
      expect(topCoins[0].score).toBeGreaterThanOrEqual(topCoins[1].score);
    });

    it('should respect the limit parameter', () => {
      const coins = Array.from({ length: 100 }, (_, i) =>
        calculateCoinScore({ ...mockCoin, id: i, cmc_rank: i }, mockGlobalMetrics, [mockCoin])
      );

      const topCoins = getTopCoins(coins, 10);
      expect(topCoins.length).toBe(10);
    });

    it('should return all coins if limit is greater than array length', () => {
      const coins = [
        calculateCoinScore(mockCoin, mockGlobalMetrics, [mockCoin]),
      ];

      const topCoins = getTopCoins(coins, 100);
      expect(topCoins.length).toBe(1);
    });
  });

  describe('getCoinsByTrend', () => {
    it('should filter coins by bullish trend', () => {
      const bullishCoin: CoinData = {
        ...mockCoin,
        id: 1,
        quote: {
          USD: {
            ...mockCoin.quote.USD,
            percent_change_24h: 5.0,
            percent_change_7d: 10.0,
          },
        },
      };

      const bearishCoin: CoinData = {
        ...mockCoin,
        id: 2,
        quote: {
          USD: {
            ...mockCoin.quote.USD,
            percent_change_24h: -5.0,
            percent_change_7d: -10.0,
          },
        },
      };

      const coins = [
        calculateCoinScore(bullishCoin, mockGlobalMetrics, [bullishCoin, bearishCoin]),
        calculateCoinScore(bearishCoin, mockGlobalMetrics, [bullishCoin, bearishCoin]),
      ];

      const bullishCoins = getCoinsByTrend(coins, 'bullish');
      expect(bullishCoins.length).toBeGreaterThan(0);
      expect(bullishCoins.every(c => c.trend === 'bullish')).toBe(true);
    });
  });

  describe('getCoinsByRiskLevel', () => {
    it('should filter coins by risk level', () => {
      const lowRiskCoin: CoinData = {
        ...mockCoin,
        id: 1,
        cmc_rank: 5,
      };

      const highRiskCoin: CoinData = {
        ...mockCoin,
        id: 2,
        cmc_rank: 5000,
      };

      const coins = [
        calculateCoinScore(lowRiskCoin, mockGlobalMetrics, [lowRiskCoin, highRiskCoin]),
        calculateCoinScore(highRiskCoin, mockGlobalMetrics, [lowRiskCoin, highRiskCoin]),
      ];

      const lowRiskCoins = getCoinsByRiskLevel(coins, 'low');
      expect(lowRiskCoins.every(c => c.riskLevel === 'low')).toBe(true);
    });
  });
});
