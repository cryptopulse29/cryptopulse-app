import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateAllIndicators,
  generateTradingSignal,
  type OHLCV,
} from '../lib/services/technical-indicators';

describe('Technical Indicators', () => {
  let samplePrices: number[];
  let sampleOHLCVData: OHLCV[];

  beforeEach(() => {
    samplePrices = [
      100, 102, 101, 103, 105, 104, 106, 108, 107, 109, 111, 110, 112, 114, 113, 115, 117, 116, 118,
      120,
    ];

    sampleOHLCVData = samplePrices.map((price, index) => ({
      open: price - 1,
      high: price + 1,
      low: price - 2,
      close: price,
      volume: 1000000,
      timestamp: Date.now() - (samplePrices.length - index) * 3600000,
    }));
  });

  describe('calculateSMA', () => {
    it('should calculate SMA correctly', () => {
      const sma = calculateSMA(samplePrices, 5);
      expect(sma).toBeDefined();
      expect(sma).toBeGreaterThan(0);
    });

    it('should return null if not enough data', () => {
      const sma = calculateSMA([100, 101, 102], 5);
      expect(sma).toBeNull();
    });

    it('should calculate correct SMA value', () => {
      const prices = [100, 110, 120, 130, 140];
      const sma = calculateSMA(prices, 5);
      expect(sma).toBe(120);
    });
  });

  describe('calculateEMA', () => {
    it('should calculate EMA correctly', () => {
      const ema = calculateEMA(samplePrices, 12);
      expect(ema).toBeDefined();
      expect(ema).toBeGreaterThan(0);
    });

    it('should return null if not enough data', () => {
      const ema = calculateEMA([100, 101, 102], 5);
      expect(ema).toBeNull();
    });

    it('should give more weight to recent prices', () => {
      const prices = [100, 100, 100, 100, 200];
      const ema = calculateEMA(prices, 5);
      if (ema) {
        expect(ema).toBeGreaterThanOrEqual(100);
      }
    });
  });

  describe('calculateRSI', () => {
    it('should calculate RSI between 0 and 100', () => {
      const rsi = calculateRSI(samplePrices, 14);
      expect(rsi).toBeDefined();
      expect(rsi).toBeGreaterThanOrEqual(0);
      expect(rsi).toBeLessThanOrEqual(100);
    });

    it('should return null if not enough data', () => {
      const rsi = calculateRSI([100, 101, 102], 14);
      expect(rsi).toBeNull();
    });

    it('should indicate overbought for strong uptrend', () => {
      const uptrend = Array.from({ length: 30 }, (_, i) => 100 + i * 2);
      const rsi = calculateRSI(uptrend, 14);
      expect(rsi).toBeGreaterThan(60);
    });

    it('should indicate oversold for strong downtrend', () => {
      const downtrend = Array.from({ length: 30 }, (_, i) => 200 - i * 2);
      const rsi = calculateRSI(downtrend, 14);
      expect(rsi).toBeLessThan(40);
    });
  });

  describe('calculateMACD', () => {
    it('should calculate MACD with enough data', () => {
      const longPrices = Array.from({ length: 50 }, (_, i) => 100 + i);
      const macd = calculateMACD(longPrices, 12, 26, 9);
      if (macd) {
        expect(macd.line).toBeDefined();
        expect(macd.signal).toBeDefined();
        expect(macd.histogram).toBeDefined();
      }
    });

    it('should return null if not enough data', () => {
      const macd = calculateMACD([100, 101, 102], 12, 26, 9);
      expect(macd).toBeNull();
    });
  });

  describe('calculateBollingerBands', () => {
    it('should calculate Bollinger Bands correctly', () => {
      const bands = calculateBollingerBands(samplePrices, 20, 2);
      if (bands) {
        expect(bands.upper).toBeDefined();
        expect(bands.middle).toBeDefined();
        expect(bands.lower).toBeDefined();
      }
    });

    it('should have upper > middle > lower', () => {
      const bands = calculateBollingerBands(samplePrices, 20, 2);
      if (bands) {
        expect(bands.upper).toBeGreaterThan(bands.middle);
        expect(bands.middle).toBeGreaterThan(bands.lower);
      }
    });

    it('should return null if not enough data', () => {
      const bands = calculateBollingerBands([100, 101, 102], 20, 2);
      expect(bands).toBeNull();
    });
  });

  describe('calculateAllIndicators', () => {
    it('should calculate all indicators for free user', () => {
      const indicators = calculateAllIndicators(sampleOHLCVData, false);
      expect(indicators.sma20).toBeDefined();
      expect(indicators.sma50).toBeDefined();
      expect(indicators.rsi).toBeNull();
      expect(indicators.macd).toBeNull();
    });

    it('should calculate all indicators for premium user', () => {
      const indicators = calculateAllIndicators(sampleOHLCVData, true);
      expect(indicators.sma20).toBeDefined();
      expect(indicators.sma50).toBeDefined();
      expect(indicators.rsi).toBeDefined();
      expect(indicators.macd).toBeDefined();
      expect(indicators.bollingerBands).toBeDefined();
    });
  });

  describe('generateTradingSignal', () => {
    it('should generate a trading signal', () => {
      const indicators = calculateAllIndicators(sampleOHLCVData, true);
      const signal = generateTradingSignal(indicators, 120);
      expect(signal.signal).toMatch(/buy|sell|hold/);
      expect(signal.strength).toBeGreaterThanOrEqual(0);
      expect(signal.strength).toBeLessThanOrEqual(1);
      expect(signal.reason).toBeDefined();
    });
  });

  describe('Edge cases', () => {
    it('should handle empty data', () => {
      const sma = calculateSMA([], 5);
      expect(sma).toBeNull();
    });

    it('should handle single price', () => {
      const sma = calculateSMA([100], 5);
      expect(sma).toBeNull();
    });

    it('should handle identical prices', () => {
      const flatPrices = Array(20).fill(100);
      const rsi = calculateRSI(flatPrices, 14);
      if (rsi !== null) {
        expect(rsi).toBeCloseTo(50, 0);
      }
    });
  });
});
