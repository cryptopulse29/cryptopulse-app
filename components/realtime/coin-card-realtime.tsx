/**
 * Composant Carte de Coin avec Prix en Temps Réel
 * Affiche les informations du coin avec animations uniquement sur les prix et valeurs
 */

import React from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { CompactPriceTicker } from './price-ticker';
import { CompactSparkline } from './sparkline-chart';
import { useRealtimePrice } from '@/hooks/use-realtime-price';

interface CoinCardRealtimeProps {
  symbol: string;
  name: string;
  initialPrice: number;
  initialScore: number;
  volume24h?: number;
  trend?: 'bullish' | 'bearish' | 'neutral';
  onPress?: () => void;
}

export function CoinCardRealtime({
  symbol,
  name,
  initialPrice,
  initialScore,
  volume24h,
  trend = 'neutral',
  onPress,
}: CoinCardRealtimeProps) {
  const { price, changePercent24h, isUp, score, animationState } = useRealtimePrice({
    symbol,
    initialPrice,
    initialScore,
  });

  // Animations uniquement pour les prix et valeurs
  const priceScaleAnim = React.useRef(new Animated.Value(1)).current;
  const scoreScaleAnim = React.useRef(new Animated.Value(1)).current;
  const priceColorAnim = React.useRef(new Animated.Value(isUp ? 1 : 0)).current;

  // Animer le prix quand il change
  React.useEffect(() => {
    if (animationState.isAnimating) {
      Animated.sequence([
        Animated.timing(priceScaleAnim, {
          toValue: 1.05,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(priceScaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [animationState.isAnimating, priceScaleAnim]);

  // Animer le score
  React.useEffect(() => {
    if (animationState.isAnimating) {
      Animated.sequence([
        Animated.timing(scoreScaleAnim, {
          toValue: 1.08,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scoreScaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [animationState.isAnimating, scoreScaleAnim]);

  // Animer la couleur du prix
  React.useEffect(() => {
    Animated.timing(priceColorAnim, {
      toValue: isUp ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isUp, priceColorAnim]);

  const priceColor = priceColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#F87171', '#4ADE80'], // Red to Green
  });

  const backgroundColor = isUp ? '#10B981' : '#EF4444';
  const backgroundOpacity = 0.05; // Pas d'animation du fond

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <View
        style={{
          backgroundColor: `rgba(${isUp ? '16, 185, 129' : '239, 68, 68'}, ${backgroundOpacity})`,
        }}
        className="rounded-lg p-4 border border-border mb-3"
      >
        {/* En-tête : Symbole et Prix */}
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className="text-lg font-bold text-foreground">{symbol}</Text>
            <Text className="text-sm text-muted">{name}</Text>
          </View>

          {/* Prix et Changement - AVEC ANIMATIONS */}
          <View className="items-end">
            <Animated.Text
              style={[
                { transform: [{ scale: priceScaleAnim }] },
                { color: priceColor as any },
              ]}
              className="text-lg font-bold"
            >
              ${price.toFixed(2)}
            </Animated.Text>
            <Animated.View
              style={[
                { transform: [{ scale: priceScaleAnim }] },
              ]}
              className={`flex-row items-center gap-1 px-2 py-1 rounded ${isUp ? 'bg-success/10' : 'bg-error/10'}`}
            >
              <Text className={`text-sm font-semibold ${isUp ? 'text-success' : 'text-error'}`}>
                {isUp ? '↑' : '↓'} {Math.abs(changePercent24h).toFixed(2)}%
              </Text>
            </Animated.View>
          </View>
        </View>

        {/* Score de Croissance - AVEC ANIMATION */}
        <View className="flex-row items-center justify-between mb-3 p-2 bg-surface rounded">
          <Text className="text-sm text-muted">Score</Text>
          <Animated.View
            style={[
              { transform: [{ scale: scoreScaleAnim }] },
            ]}
            className="flex-row items-center gap-2"
          >
            <View className={`px-3 py-1 rounded-full ${score > 70 ? 'bg-success/20' : score > 40 ? 'bg-warning/20' : 'bg-error/20'}`}>
              <Text className={`text-sm font-bold ${score > 70 ? 'text-success' : score > 40 ? 'text-warning' : 'text-error'}`}>
                {score.toFixed(0)}/100
              </Text>
            </View>
          </Animated.View>
        </View>

        {/* Sparkline Chart */}
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-xs text-muted">Tendance 24h</Text>
          <CompactSparkline symbol={symbol} isUp={isUp} />
        </View>

        {/* Volume 24h - SANS ANIMATION */}
        {volume24h && (
          <View className="flex-row items-center justify-between text-sm">
            <Text className="text-muted">Vol 24h</Text>
            <Text className="text-foreground font-semibold">
              ${(volume24h / 1000000).toFixed(2)}M
            </Text>
          </View>
        )}

        {/* Indicateur d'Animation */}
        {animationState.isAnimating && (
          <View className="mt-2 flex-row items-center gap-2">
            <View className={`w-1.5 h-1.5 rounded-full ${animationState.animationDirection === 'up' ? 'bg-success' : 'bg-error'}`} />
            <Text className="text-xs text-muted">
              {animationState.animationDirection === 'up' ? 'En hausse' : 'En baisse'}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

/**
 * Composant Liste de Coins avec Prix en Temps Réel
 */
interface CoinListRealtimeProps {
  coins: Array<{
    symbol: string;
    name: string;
    price: number;
    score: number;
    volume24h?: number;
  }>;
  onCoinPress?: (symbol: string) => void;
}

export function CoinListRealtime({ coins, onCoinPress }: CoinListRealtimeProps) {
  return (
    <View className="gap-2">
      {coins.map((coin) => (
        <CoinCardRealtime
          key={coin.symbol}
          symbol={coin.symbol}
          name={coin.name}
          initialPrice={coin.price}
          initialScore={coin.score}
          volume24h={coin.volume24h}
          onPress={() => onCoinPress?.(coin.symbol)}
        />
      ))}
    </View>
  );
}
