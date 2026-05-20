/**
 * useTechnicalIndicators Hook
 * Manages technical indicators calculation and caching
 */

import { useState, useCallback, useEffect } from 'react';
import {
  calculateAllIndicators,
  generateTradingSignal,
  formatIndicators,
  type OHLCV,
  type TechnicalIndicators,
} from '@/lib/services/technical-indicators';
import { useSubscription } from '@/lib/subscription-context';

export interface TradingSignal {
  signal: 'buy' | 'sell' | 'hold';
  strength: number;
  reason: string;
}

export function useTechnicalIndicators(
  ohlcvData: OHLCV[],
  currentPrice: number
) {
  const { tier } = useSubscription();
  const isPremium = tier === 'premium';

  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [tradingSignal, setTradingSignal] = useState<TradingSignal | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate indicators
  const calculateIndicators = useCallback(() => {
    try {
      setLoading(true);
      setError(null);

      if (!ohlcvData || ohlcvData.length === 0) {
        setIndicators(null);
        setTradingSignal(null);
        return;
      }

      // Calculate all indicators
      const calculatedIndicators = calculateAllIndicators(ohlcvData, isPremium);
      setIndicators(calculatedIndicators);

      // Generate trading signal
      if (isPremium && calculatedIndicators) {
        const signal = generateTradingSignal(calculatedIndicators, currentPrice);
        setTradingSignal(signal);
      }

      setLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error calculating indicators';
      setError(errorMessage);
      setLoading(false);
    }
  }, [ohlcvData, currentPrice, isPremium]);

  // Recalculate when data changes
  useEffect(() => {
    calculateIndicators();
  }, [calculateIndicators]);

  // Format indicators for display
  const formattedIndicators = indicators ? formatIndicators(indicators) : null;

  // Get signal color
  const getSignalColor = (signal: TradingSignal | null): string => {
    if (!signal) return '#9BA1A6'; // muted
    if (signal.signal === 'buy') return '#22C55E'; // success
    if (signal.signal === 'sell') return '#EF4444'; // error
    return '#F59E0B'; // warning
  };

  return {
    indicators,
    tradingSignal,
    formattedIndicators,
    loading,
    error,
    signalColor: tradingSignal ? getSignalColor(tradingSignal) : '#9BA1A6',
    isPremium,
    refresh: calculateIndicators,
  };
}
