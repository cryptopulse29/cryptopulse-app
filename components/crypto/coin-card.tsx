/**
 * CoinCard Component
 * Displays a single cryptocurrency with key metrics
 */

import { Pressable, View, Text } from 'react-native';
import { CoinScore } from '@/lib/services/analysis';
import { cn } from '@/lib/utils';

interface CoinCardProps {
  coin: CoinScore;
  onPress?: () => void;
}

export function CoinCard({ coin, onPress }: CoinCardProps) {
  const isPositive = coin.change24h >= 0;
  const changeColor = isPositive ? 'text-success' : 'text-error';
  const scoreColor = coin.score >= 70 ? 'text-success' : coin.score >= 50 ? 'text-warning' : 'text-error';

  const formatPrice = (price: number) => {
    if (price >= 1) {
      return `$${price.toFixed(2)}`;
    }
    return `$${price.toFixed(6)}`;
  };

  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View className="bg-surface rounded-lg p-4 mb-3 border border-border">
        {/* Header: Name and Symbol */}
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className="text-lg font-semibold text-foreground">
              {coin.symbol}
            </Text>
            <Text className="text-sm text-muted">
              {coin.name}
            </Text>
          </View>
          
          {/* Score Badge */}
          <View className={cn(
            'px-3 py-1 rounded-full',
            coin.score >= 70 ? 'bg-success/20' : coin.score >= 50 ? 'bg-warning/20' : 'bg-error/20'
          )}>
            <Text className={cn('text-sm font-semibold', scoreColor)}>
              {coin.score}/100
            </Text>
          </View>
        </View>

        {/* Price and Change */}
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-2xl font-bold text-foreground">
            {formatPrice(coin.price)}
          </Text>
          
          <View className={cn(
            'px-3 py-1 rounded-full',
            isPositive ? 'bg-success/20' : 'bg-error/20'
          )}>
            <Text className={cn('text-sm font-semibold', changeColor)}>
              {formatChange(coin.change24h)} (24h)
            </Text>
          </View>
        </View>

        {/* Trend and Risk */}
        <View className="flex-row justify-between items-center">
          {/* Trend Badge */}
          <View className={cn(
            'px-3 py-1 rounded-full',
            coin.trend === 'bullish' ? 'bg-success/20' :
            coin.trend === 'bearish' ? 'bg-error/20' :
            'bg-muted/20'
          )}>
            <Text className={cn(
              'text-xs font-semibold',
              coin.trend === 'bullish' ? 'text-success' :
              coin.trend === 'bearish' ? 'text-error' :
              'text-muted'
            )}>
              {coin.trend === 'bullish' ? '📈 Bullish' :
               coin.trend === 'bearish' ? '📉 Bearish' :
               '➡️ Neutral'}
            </Text>
          </View>

          {/* Risk Badge */}
          <View className={cn(
            'px-3 py-1 rounded-full',
            coin.riskLevel === 'low' ? 'bg-success/20' :
            coin.riskLevel === 'medium' ? 'bg-warning/20' :
            'bg-error/20'
          )}>
            <Text className={cn(
              'text-xs font-semibold',
              coin.riskLevel === 'low' ? 'text-success' :
              coin.riskLevel === 'medium' ? 'text-warning' :
              'text-error'
            )}>
              {coin.riskLevel === 'low' ? '🛡️ Low Risk' :
               coin.riskLevel === 'medium' ? '⚠️ Medium Risk' :
               '🔥 High Risk'}
            </Text>
          </View>
        </View>

        {/* Additional Info */}
        <View className="mt-3 pt-3 border-t border-border">
          <View className="flex-row justify-between text-xs text-muted">
            <Text className="text-xs text-muted">
              24h: {formatChange(coin.change24h)} | 7d: {formatChange(coin.change7d)}
            </Text>
            <Text className="text-xs text-muted">
              Vol: ${(coin.volume24h / 1e9).toFixed(2)}B
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
