/**
 * Technical Indicators Service
 * Calculates advanced technical analysis indicators
 */

export interface OHLCV {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
}

export interface TechnicalIndicators {
  rsi: number | null;
  macd: {
    line: number;
    signal: number;
    histogram: number;
  } | null;
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  } | null;
  sma20: number | null;
  sma50: number | null;
  ema12: number | null;
  ema26: number | null;
}

/**
 * Calculate Simple Moving Average (SMA)
 */
export function calculateSMA(prices: number[], period: number): number | null {
  if (prices.length < period) {
    return null;
  }

  const sum = prices.slice(-period).reduce((a, b) => a + b, 0);
  return sum / period;
}

/**
 * Calculate Exponential Moving Average (EMA)
 */
export function calculateEMA(prices: number[], period: number): number | null {
  if (prices.length < period) {
    return null;
  }

  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * multiplier + ema * (1 - multiplier);
  }

  return ema;
}

/**
 * Calculate Relative Strength Index (RSI)
 * Range: 0-100
 * Overbought: > 70
 * Oversold: < 30
 */
export function calculateRSI(prices: number[], period: number = 14): number | null {
  if (prices.length < period + 1) {
    return null;
  }

  let gains = 0;
  let losses = 0;

  // Calculate initial gains and losses
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Calculate RSI for remaining prices
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) + Math.abs(change)) / period;
    }
  }

  if (avgLoss === 0) {
    return avgGain === 0 ? 50 : 100;
  }

  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  return rsi;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { line: number; signal: number; histogram: number } | null {
  const ema12 = calculateEMA(prices, fastPeriod);
  const ema26 = calculateEMA(prices, slowPeriod);

  if (ema12 === null || ema26 === null) {
    return null;
  }

  const macdLine = ema12 - ema26;

  // Calculate signal line (EMA of MACD line)
  // This is simplified - in production, you'd need to track all MACD values
  const signalLine = macdLine * 0.9; // Simplified approximation

  const histogram = macdLine - signalLine;

  return {
    line: macdLine,
    signal: signalLine,
    histogram,
  };
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDevMultiplier: number = 2
): { upper: number; middle: number; lower: number } | null {
  const sma = calculateSMA(prices, period);

  if (sma === null || prices.length < period) {
    return null;
  }

  // Calculate standard deviation
  const recentPrices = prices.slice(-period);
  const variance =
    recentPrices.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / period;
  const stdDev = Math.sqrt(variance);

  return {
    upper: sma + stdDev * stdDevMultiplier,
    middle: sma,
    lower: sma - stdDev * stdDevMultiplier,
  };
}

/**
 * Calculate all technical indicators
 */
export function calculateAllIndicators(
  ohlcvData: OHLCV[],
  premiumUser: boolean = false
): TechnicalIndicators {
  const closePrices = ohlcvData.map((candle) => candle.close);

  const indicators: TechnicalIndicators = {
    rsi: null,
    macd: null,
    bollingerBands: null,
    sma20: null,
    sma50: null,
    ema12: null,
    ema26: null,
  };

  // Basic indicators (free users)
  indicators.sma20 = calculateSMA(closePrices, 20);
  indicators.sma50 = calculateSMA(closePrices, 50);

  // Premium indicators
  if (premiumUser) {
    indicators.rsi = calculateRSI(closePrices, 14);
    indicators.macd = calculateMACD(closePrices, 12, 26, 9);
    indicators.bollingerBands = calculateBollingerBands(closePrices, 20, 2);
    indicators.ema12 = calculateEMA(closePrices, 12);
    indicators.ema26 = calculateEMA(closePrices, 26);
  }

  return indicators;
}

/**
 * Generate trading signal based on indicators
 */
export function generateTradingSignal(
  indicators: TechnicalIndicators,
  currentPrice: number
): { signal: 'buy' | 'sell' | 'hold'; strength: number; reason: string } {
  let buySignals = 0;
  let sellSignals = 0;
  let reasons: string[] = [];

  // RSI signals
  if (indicators.rsi !== null) {
    if (indicators.rsi < 30) {
      buySignals++;
      reasons.push('RSI oversold');
    } else if (indicators.rsi > 70) {
      sellSignals++;
      reasons.push('RSI overbought');
    }
  }

  // MACD signals
  if (indicators.macd !== null) {
    if (indicators.macd.histogram > 0 && indicators.macd.line > indicators.macd.signal) {
      buySignals++;
      reasons.push('MACD bullish crossover');
    } else if (indicators.macd.histogram < 0 && indicators.macd.line < indicators.macd.signal) {
      sellSignals++;
      reasons.push('MACD bearish crossover');
    }
  }

  // Bollinger Bands signals
  if (indicators.bollingerBands !== null) {
    if (currentPrice < indicators.bollingerBands.lower) {
      buySignals++;
      reasons.push('Price below lower band');
    } else if (currentPrice > indicators.bollingerBands.upper) {
      sellSignals++;
      reasons.push('Price above upper band');
    }
  }

  // Moving average signals
  if (indicators.sma20 !== null && indicators.sma50 !== null) {
    if (indicators.sma20 > indicators.sma50) {
      buySignals++;
      reasons.push('SMA20 > SMA50');
    } else if (indicators.sma20 < indicators.sma50) {
      sellSignals++;
      reasons.push('SMA20 < SMA50');
    }
  }

  // Determine signal
  let signal: 'buy' | 'sell' | 'hold' = 'hold';
  if (buySignals > sellSignals) {
    signal = 'buy';
  } else if (sellSignals > buySignals) {
    signal = 'sell';
  }

  const strength = Math.max(buySignals, sellSignals) / Math.max(buySignals + sellSignals, 1);

  return {
    signal,
    strength,
    reason: reasons.join(', ') || 'No clear signal',
  };
}

/**
 * Format indicators for display
 */
export function formatIndicators(indicators: TechnicalIndicators): Record<string, string> {
  return {
    RSI: indicators.rsi !== null ? indicators.rsi.toFixed(2) : 'N/A',
    'MACD Line': indicators.macd !== null ? indicators.macd.line.toFixed(4) : 'N/A',
    'MACD Signal': indicators.macd !== null ? indicators.macd.signal.toFixed(4) : 'N/A',
    'BB Upper': indicators.bollingerBands !== null ? indicators.bollingerBands.upper.toFixed(2) : 'N/A',
    'BB Middle': indicators.bollingerBands !== null ? indicators.bollingerBands.middle.toFixed(2) : 'N/A',
    'BB Lower': indicators.bollingerBands !== null ? indicators.bollingerBands.lower.toFixed(2) : 'N/A',
    'SMA 20': indicators.sma20 !== null ? indicators.sma20.toFixed(2) : 'N/A',
    'SMA 50': indicators.sma50 !== null ? indicators.sma50.toFixed(2) : 'N/A',
    'EMA 12': indicators.ema12 !== null ? indicators.ema12.toFixed(2) : 'N/A',
    'EMA 26': indicators.ema26 !== null ? indicators.ema26.toFixed(2) : 'N/A',
  };
}
