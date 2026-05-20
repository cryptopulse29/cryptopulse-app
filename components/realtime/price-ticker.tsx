/**
 * Composant Ticker de Prix en Temps Réel
 * Affiche les prix avec animations de monté/descente
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, useWindowDimensions } from 'react-native';
import { useRealtimePrice } from '@/hooks/use-realtime-price';

interface PriceTickerProps {
  symbol: string;
  initialPrice: number;
  initialScore?: number;
  showScore?: boolean;
  compact?: boolean;
}

export function PriceTicker({
  symbol,
  initialPrice,
  initialScore = 50,
  showScore = true,
  compact = false,
}: PriceTickerProps) {
  const { price, changePercent24h, isUp, score, scoreChange, animationState } = useRealtimePrice({
    symbol,
    initialPrice,
    initialScore,
  });

  // Animations
  const priceScaleAnim = useRef(new Animated.Value(1)).current;
  const priceColorAnim = useRef(new Animated.Value(isUp ? 1 : 0)).current;
  const scoreScaleAnim = useRef(new Animated.Value(1)).current;

  // Animer le prix quand il change
  useEffect(() => {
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

  // Animer la couleur du prix
  useEffect(() => {
    Animated.timing(priceColorAnim, {
      toValue: isUp ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isUp, priceColorAnim]);

  // Animer le score
  useEffect(() => {
    if (scoreChange !== 0) {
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
  }, [scoreChange, scoreScaleAnim]);

  const priceColor = priceColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#F87171', '#4ADE80'], // Red to Green
  });

  if (compact) {
    return (
      <View className="flex-row items-center gap-2">
        <Animated.Text
          style={[
            { transform: [{ scale: priceScaleAnim }] },
            { color: priceColor as any },
          ]}
          className="text-lg font-bold"
        >
          ${price.toFixed(2)}
        </Animated.Text>
        <Text className={`text-sm font-semibold ${isUp ? 'text-success' : 'text-error'}`}>
          {isUp ? '↑' : '↓'} {Math.abs(changePercent24h).toFixed(2)}%
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-3">
      {/* Prix Principal */}
      <View className="flex-row items-baseline gap-2">
        <Animated.Text
          style={[
            { transform: [{ scale: priceScaleAnim }] },
            { color: priceColor as any },
          ]}
          className="text-4xl font-bold"
        >
          ${price.toFixed(2)}
        </Animated.Text>

        {/* Changement 24h */}
        <View className={`flex-row items-center gap-1 px-3 py-1 rounded-full ${isUp ? 'bg-success/10' : 'bg-error/10'}`}>
          <Text className={`text-xl ${isUp ? 'text-success' : 'text-error'}`}>
            {isUp ? '↑' : '↓'}
          </Text>
          <Text className={`text-sm font-semibold ${isUp ? 'text-success' : 'text-error'}`}>
            {Math.abs(changePercent24h).toFixed(2)}%
          </Text>
        </View>
      </View>

      {/* Score de Croissance */}
      {showScore && (
        <View className="flex-row items-center gap-3">
          <Text className="text-sm text-muted">Score de Croissance</Text>
          <Animated.View
            style={[
              { transform: [{ scale: scoreScaleAnim }] },
            ]}
            className="flex-row items-center gap-2"
          >
            <View className="flex-row items-center gap-2 px-3 py-1 rounded-full bg-primary/10">
              <Text className="text-lg font-bold text-primary">{score.toFixed(0)}/100</Text>
              <Text className={`text-sm font-semibold ${scoreChange > 0 ? 'text-success' : scoreChange < 0 ? 'text-error' : 'text-muted'}`}>
                {scoreChange > 0 ? '+' : ''}{scoreChange.toFixed(2)}
              </Text>
            </View>
          </Animated.View>
        </View>
      )}

      {/* Indicateur d'Animation */}
      {animationState.isAnimating && (
        <View className="flex-row items-center gap-2">
          <View className={`w-2 h-2 rounded-full ${animationState.animationDirection === 'up' ? 'bg-success' : 'bg-error'}`} />
          <Text className="text-xs text-muted">
            {animationState.animationDirection === 'up' ? 'En hausse' : 'En baisse'}
          </Text>
        </View>
      )}
    </View>
  );
}

/**
 * Composant Ticker Compact pour les Listes
 */
export function CompactPriceTicker({
  symbol,
  initialPrice,
  initialScore = 50,
}: Omit<PriceTickerProps, 'compact'>) {
  return (
    <PriceTicker
      symbol={symbol}
      initialPrice={initialPrice}
      initialScore={initialScore}
      showScore={false}
      compact={true}
    />
  );
}
