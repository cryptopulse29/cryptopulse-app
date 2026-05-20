/**
 * Crypto Analysis Service
 * Implements scoring algorithms to identify coins with growth potential
 */

import { CoinData, GlobalMetrics } from './coinmarketcap';

export interface CoinScore {
  id: number;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  change7d: number;
  change30d: number;
  marketCap: number;
  volume24h: number;
  score: number; // 0-100
  factors: ScoreFactors;
  trend: 'bullish' | 'bearish' | 'neutral';
  riskLevel: 'low' | 'medium' | 'high';
}

export interface ScoreFactors {
  momentumScore: number; // Based on recent price changes
  volatilityScore: number; // Based on price volatility
  volumeScore: number; // Based on trading volume
  marketCapScore: number; // Based on market cap ranking
  trendScore: number; // Based on multi-period trends
  sentimentScore: number; // Based on global market sentiment
}

/**
 * Calculate a comprehensive growth potential score for a coin
 * Score ranges from 0-100, where higher is better
 */
export function calculateCoinScore(
  coin: CoinData,
  globalMetrics: GlobalMetrics,
  allCoins: CoinData[]
): CoinScore {
  const factors = calculateScoreFactors(coin, globalMetrics, allCoins);
  
  // Weighted average of all factors
  const weights = {
    momentum: 0.30,
    volatility: 0.15,
    volume: 0.20,
    marketCap: 0.15,
    trend: 0.15,
    sentiment: 0.05,
  };

  const score = Math.round(
    factors.momentumScore * weights.momentum +
    factors.volatilityScore * weights.volatility +
    factors.volumeScore * weights.volume +
    factors.marketCapScore * weights.marketCap +
    factors.trendScore * weights.trend +
    factors.sentimentScore * weights.sentiment
  );

  const trend = determineTrend(coin);
  const riskLevel = determineRiskLevel(coin, factors);

  return {
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    price: coin.quote.USD.price,
    change24h: coin.quote.USD.percent_change_24h,
    change7d: coin.quote.USD.percent_change_7d,
    change30d: coin.quote.USD.percent_change_30d,
    marketCap: coin.quote.USD.market_cap,
    volume24h: coin.quote.USD.volume_24h,
    score: Math.max(0, Math.min(100, score)), // Clamp between 0-100
    factors,
    trend,
    riskLevel,
  };
}

/**
 * Calculate individual score factors
 */
function calculateScoreFactors(
  coin: CoinData,
  globalMetrics: GlobalMetrics,
  allCoins: CoinData[]
): ScoreFactors {
  const momentumScore = calculateMomentumScore(coin);
  const volatilityScore = calculateVolatilityScore(coin);
  const volumeScore = calculateVolumeScore(coin, globalMetrics);
  const marketCapScore = calculateMarketCapScore(coin, allCoins);
  const trendScore = calculateTrendScore(coin);
  const sentimentScore = calculateSentimentScore(globalMetrics);

  return {
    momentumScore,
    volatilityScore,
    volumeScore,
    marketCapScore,
    trendScore,
    sentimentScore,
  };
}

/**
 * Momentum Score (0-100)
 * Based on recent price changes
 * Positive momentum = higher score
 */
function calculateMomentumScore(coin: CoinData): number {
  const change24h = coin.quote.USD.percent_change_24h;
  const change7d = coin.quote.USD.percent_change_7d;
  const change30d = coin.quote.USD.percent_change_30d;

  // Recent momentum is more important
  const recentMomentum = (change24h * 0.5 + change7d * 0.3 + change30d * 0.2) / 100;
  
  // Convert to 0-100 scale
  // -50% to +50% maps to 0-100
  const score = 50 + recentMomentum * 50;
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Volatility Score (0-100)
 * Based on price volatility
 * Moderate volatility is good (not too stable, not too chaotic)
 */
function calculateVolatilityScore(coin: CoinData): number {
  const change24h = Math.abs(coin.quote.USD.percent_change_24h);
  const change7d = Math.abs(coin.quote.USD.percent_change_7d);
  const change30d = Math.abs(coin.quote.USD.percent_change_30d);

  // Average absolute change
  const avgVolatility = (change24h + change7d / 7 + change30d / 30) / 3;
  
  // Ideal volatility is around 5-15% per day
  // Too low (< 2%) = stable but boring, score 40
  // Ideal (5-10%) = score 90
  // Too high (> 20%) = risky, score 30
  
  if (avgVolatility < 2) return 40;
  if (avgVolatility > 20) return 30;
  
  // Map 2-20 to 40-90
  const score = 40 + ((avgVolatility - 2) / 18) * 50;
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Volume Score (0-100)
 * Based on trading volume relative to market cap
 * Higher volume = better liquidity and more trading activity
 */
function calculateVolumeScore(coin: CoinData, globalMetrics: GlobalMetrics): number {
  const volume24h = coin.quote.USD.volume_24h;
  const marketCap = coin.quote.USD.market_cap;
  
  // Volume to market cap ratio
  // Ideal is 5-20% of market cap
  const volumeRatio = (volume24h / marketCap) * 100;
  
  if (volumeRatio < 1) return 30; // Very low volume
  if (volumeRatio > 50) return 50; // Possibly inflated
  
  // Map 1-50 to 30-90
  const score = 30 + ((volumeRatio - 1) / 49) * 60;
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Market Cap Score (0-100)
 * Based on market cap ranking
 * Smaller cap coins have more growth potential but are riskier
 * Sweet spot: rank 100-1000 (mid-cap altcoins)
 */
function calculateMarketCapScore(coin: CoinData, allCoins: CoinData[]): number {
  const rank = coin.cmc_rank;
  
  // Top 10: established, less growth potential (score 40)
  // 100-1000: good growth potential (score 85)
  // 1000+: very high risk (score 50)
  
  if (rank <= 10) return 40;
  if (rank > 5000) return 30;
  
  if (rank >= 100 && rank <= 1000) {
    return 85;
  }
  
  if (rank >= 1000 && rank <= 5000) {
    return 60 + ((5000 - rank) / 4000) * 25;
  }
  
  // Rank 10-100
  return 40 + ((100 - rank) / 90) * 45;
}

/**
 * Trend Score (0-100)
 * Based on multi-period trend consistency
 * All positive or all negative = strong trend = higher score
 */
function calculateTrendScore(coin: CoinData): number {
  const change1h = coin.quote.USD.percent_change_1h;
  const change24h = coin.quote.USD.percent_change_24h;
  const change7d = coin.quote.USD.percent_change_7d;
  const change30d = coin.quote.USD.percent_change_30d;

  // Count positive changes
  let positiveCount = 0;
  if (change1h > 0) positiveCount++;
  if (change24h > 0) positiveCount++;
  if (change7d > 0) positiveCount++;
  if (change30d > 0) positiveCount++;

  // Strong uptrend (all positive) = 90
  // Mixed = 50
  // Strong downtrend (all negative) = 30
  
  if (positiveCount === 4) return 90;
  if (positiveCount === 3) return 75;
  if (positiveCount === 2) return 50;
  if (positiveCount === 1) return 35;
  
  return 20; // All negative
}

/**
 * Sentiment Score (0-100)
 * Based on global market sentiment
 * Fear and Greed Index, market dominance, etc.
 */
function calculateSentimentScore(globalMetrics: GlobalMetrics): number {
  // Fear and Greed Index (0-100)
  // If available, use it directly
  if (globalMetrics.fear_and_greed_index !== undefined) {
    return globalMetrics.fear_and_greed_index;
  }
  
  // Fallback: use BTC dominance as proxy
  // High dominance = Bitcoin strength = positive sentiment
  const btcDominance = globalMetrics.btc_dominance;
  
  // 40-50% dominance = healthy = score 70
  // < 40% = altseason = score 85
  // > 60% = Bitcoin dominance = score 50
  
  if (btcDominance < 40) return 85;
  if (btcDominance > 60) return 50;
  
  return 50 + ((50 - btcDominance) / 20) * 35;
}

/**
 * Determine trend direction
 */
function determineTrend(coin: CoinData): 'bullish' | 'bearish' | 'neutral' {
  const change24h = coin.quote.USD.percent_change_24h;
  const change7d = coin.quote.USD.percent_change_7d;

  if (change24h > 2 && change7d > 5) return 'bullish';
  if (change24h < -2 && change7d < -5) return 'bearish';
  
  return 'neutral';
}

/**
 * Determine risk level
 */
function determineRiskLevel(
  coin: CoinData,
  factors: ScoreFactors
): 'low' | 'medium' | 'high' {
  const rank = coin.cmc_rank;
  const volatility = Math.abs(coin.quote.USD.percent_change_24h);

  // Top 50: low risk
  if (rank <= 50) return 'low';
  
  // High volatility: high risk
  if (volatility > 15) return 'high';
  
  // Rank 50-500: medium risk
  if (rank <= 500) return 'medium';
  
  // Beyond 500: high risk
  return 'high';
}

/**
 * Sort coins by score and return top performers
 */
export function getTopCoins(
  coins: CoinScore[],
  limit: number = 10
): CoinScore[] {
  return coins
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get coins by trend
 */
export function getCoinsByTrend(
  coins: CoinScore[],
  trend: 'bullish' | 'bearish' | 'neutral'
): CoinScore[] {
  return coins.filter(coin => coin.trend === trend);
}

/**
 * Get coins by risk level
 */
export function getCoinsByRiskLevel(
  coins: CoinScore[],
  riskLevel: 'low' | 'medium' | 'high'
): CoinScore[] {
  return coins.filter(coin => coin.riskLevel === riskLevel);
}
