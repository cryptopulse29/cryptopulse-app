/**
 * Hook for managing cryptocurrency data and analysis
 * Handles fetching, caching, and scoring of crypto data
 */

import { useEffect, useState, useCallback } from 'react';
import { getLatestListings, getGlobalMetrics, CoinData, GlobalMetrics } from '@/lib/services/coinmarketcap';
import { calculateCoinScore, CoinScore, getTopCoins } from '@/lib/services/analysis';

export interface CryptoDataState {
  coins: CoinScore[];
  globalMetrics: GlobalMetrics | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

const CACHE_DURATION = 60000; // 1 minute
let cachedCoins: CoinScore[] = [];
let cachedMetrics: GlobalMetrics | null = null;
let lastCacheTime = 0;

/**
 * Hook to fetch and manage cryptocurrency data
 */
export function useCryptoData(limit: number = 100) {
  const [state, setState] = useState<CryptoDataState>({
    coins: [],
    globalMetrics: null,
    loading: true,
    error: null,
    lastUpdated: null,
  });

  const fetchData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      // Check cache
      const now = Date.now();
      if (cachedCoins.length > 0 && now - lastCacheTime < CACHE_DURATION) {
        setState(prev => ({
          ...prev,
          coins: cachedCoins,
          globalMetrics: cachedMetrics,
          loading: false,
          lastUpdated: new Date(lastCacheTime),
        }));
        return;
      }

      // Fetch fresh data
      const [rawCoins, metrics] = await Promise.all([
        getLatestListings(limit),
        getGlobalMetrics(),
      ]);

      // Calculate scores for all coins
      const scoredCoins = rawCoins.map(coin =>
        calculateCoinScore(coin, metrics, rawCoins)
      );

      // Cache the results
      cachedCoins = scoredCoins;
      cachedMetrics = metrics;
      lastCacheTime = now;

      setState({
        coins: scoredCoins,
        globalMetrics: metrics,
        loading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
    }
  }, [limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    ...state,
    refetch: fetchData,
  };
}

/**
 * Hook to get top coins by score
 */
export function useTopCoins(limit: number = 10) {
  const { coins, ...rest } = useCryptoData(100);
  const topCoins = getTopCoins(coins, limit);

  return {
    coins: topCoins,
    ...rest,
  };
}

/**
 * Hook to get a specific coin by ID
 */
export function useCoinById(coinId: number) {
  const { coins, ...rest } = useCryptoData(100);
  const coin = coins.find(c => c.id === coinId);

  return {
    coin,
    ...rest,
  };
}

/**
 * Hook to search coins by name or symbol
 */
export function useSearchCoins(query: string) {
  const { coins, ...rest } = useCryptoData(100);
  
  const results = coins.filter(coin =>
    coin.name.toLowerCase().includes(query.toLowerCase()) ||
    coin.symbol.toLowerCase().includes(query.toLowerCase())
  );

  return {
    coins: results,
    ...rest,
  };
}

/**
 * Hook to get coins by trend
 */
export function useCoinsByTrend(trend: 'bullish' | 'bearish' | 'neutral') {
  const { coins, ...rest } = useCryptoData(100);
  
  const filtered = coins.filter(coin => coin.trend === trend);

  return {
    coins: filtered,
    ...rest,
  };
}

/**
 * Hook to get coins by risk level
 */
export function useCoinsByRiskLevel(riskLevel: 'low' | 'medium' | 'high') {
  const { coins, ...rest } = useCryptoData(100);
  
  const filtered = coins.filter(coin => coin.riskLevel === riskLevel);

  return {
    coins: filtered,
    ...rest,
  };
}
