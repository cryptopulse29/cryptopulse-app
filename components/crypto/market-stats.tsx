/**
 * MarketStats Component
 * Displays global cryptocurrency market statistics
 */

import { View, Text } from 'react-native';
import { GlobalMetrics } from '@/lib/services/coinmarketcap';

interface MarketStatsProps {
  metrics: GlobalMetrics | null;
  loading?: boolean;
}

export function MarketStats({ metrics, loading }: MarketStatsProps) {
  if (loading || !metrics) {
    return (
      <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
        <Text className="text-muted">Chargement des statistiques du marché...</Text>
      </View>
    );
  }

  const formatLargeNumber = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toFixed(0)}`;
  };

  const getSentimentColor = (index?: number) => {
    if (!index) return 'text-muted';
    if (index >= 70) return 'text-success';
    if (index >= 50) return 'text-warning';
    return 'text-error';
  };

  const getSentimentLabel = (index?: number) => {
    if (!index) return 'N/A';
    if (index >= 70) return 'Greedy 🤑';
    if (index >= 50) return 'Neutral 😐';
    return 'Fearful 😨';
  };

  return (
    <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
      <Text className="text-lg font-semibold text-foreground mb-3">
        Statistiques du Marché
      </Text>

      {/* Market Cap */}
      <View className="mb-3 pb-3 border-b border-border">
        <Text className="text-sm text-muted mb-1">Capitalisation Totale</Text>
        <Text className="text-2xl font-bold text-foreground">
          {formatLargeNumber(metrics.total_market_cap)}
        </Text>
      </View>

      {/* Volume */}
      <View className="mb-3 pb-3 border-b border-border">
        <Text className="text-sm text-muted mb-1">Volume 24h</Text>
        <Text className="text-2xl font-bold text-foreground">
          {formatLargeNumber(metrics.total_volume_24h)}
        </Text>
      </View>

      {/* Dominance */}
      <View className="flex-row gap-4 mb-3 pb-3 border-b border-border">
        <View className="flex-1">
          <Text className="text-sm text-muted mb-1">Dominance BTC</Text>
          <Text className="text-xl font-bold text-foreground">
            {metrics.btc_dominance.toFixed(2)}%
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-sm text-muted mb-1">Dominance ETH</Text>
          <Text className="text-xl font-bold text-foreground">
            {metrics.eth_dominance.toFixed(2)}%
          </Text>
        </View>
      </View>

      {/* Sentiment */}
      <View>
        <Text className="text-sm text-muted mb-1">Sentiment du Marché</Text>
        <View className="flex-row items-center justify-between">
          <Text className={`text-xl font-bold ${getSentimentColor(metrics.fear_and_greed_index)}`}>
            {getSentimentLabel(metrics.fear_and_greed_index)}
          </Text>
          {metrics.fear_and_greed_index !== undefined && (
            <Text className="text-sm text-muted">
              Index: {metrics.fear_and_greed_index}
            </Text>
          )}
        </View>
      </View>

      {/* Active Cryptocurrencies */}
      <View className="mt-3 pt-3 border-t border-border">
        <Text className="text-xs text-muted">
          {metrics.active_cryptocurrencies.toLocaleString()} cryptomonnaies actives
        </Text>
      </View>
    </View>
  );
}
