/**
 * Technical Indicators Display Component
 * Shows RSI, MACD, Bollinger Bands for premium users
 */

import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useTechnicalIndicators } from '@/hooks/use-technical-indicators';
import { type OHLCV } from '@/lib/services/technical-indicators';

interface TechnicalIndicatorsDisplayProps {
  ohlcvData: OHLCV[];
  currentPrice: number;
  coinSymbol: string;
}

export function TechnicalIndicatorsDisplay({
  ohlcvData,
  currentPrice,
  coinSymbol,
}: TechnicalIndicatorsDisplayProps) {
  const { indicators, tradingSignal, formattedIndicators, isPremium, loading } =
    useTechnicalIndicators(ohlcvData, currentPrice);

  if (!isPremium) {
    return (
      <View className="bg-surface rounded-lg p-4 border border-border">
        <Text className="text-foreground font-semibold mb-2">Indicateurs Avancés</Text>
        <Text className="text-muted text-sm">
          Mettez à niveau vers Premium pour accéder aux indicateurs techniques avancés (RSI, MACD,
          Bandes de Bollinger)
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View className="bg-surface rounded-lg p-4 border border-border">
        <Text className="text-muted">Calcul des indicateurs...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="bg-surface rounded-lg border border-border">
      {/* Trading Signal */}
      {tradingSignal && (
        <View className="p-4 border-b border-border">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-foreground font-semibold">Signal de Trading</Text>
            <View
              className="px-3 py-1 rounded-full"
              style={{
                backgroundColor:
                  tradingSignal.signal === 'buy'
                    ? '#22C55E20'
                    : tradingSignal.signal === 'sell'
                      ? '#EF444420'
                      : '#F59E0B20',
              }}
            >
              <Text
                className="font-semibold text-sm"
                style={{
                  color:
                    tradingSignal.signal === 'buy'
                      ? '#22C55E'
                      : tradingSignal.signal === 'sell'
                        ? '#EF4444'
                        : '#F59E0B',
                }}
              >
                {tradingSignal.signal.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text className="text-muted text-sm mb-2">Force: {Math.round(tradingSignal.strength * 100)}%</Text>
          <Text className="text-muted text-xs">{tradingSignal.reason}</Text>
        </View>
      )}

      {/* RSI */}
      {indicators?.rsi !== null && (
        <View className="p-4 border-b border-border">
          <Text className="text-foreground font-semibold mb-2">RSI (14)</Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-bold text-primary">{indicators?.rsi?.toFixed(2)}</Text>
            <View className="flex-1 ml-4">
              <View className="h-2 bg-border rounded-full overflow-hidden">
                <View
                  className="h-full bg-primary"
                  style={{
                    width: `${((indicators?.rsi || 0) / 100) * 100}%`,
                  }}
                />
              </View>
              <View className="flex-row justify-between mt-1">
                <Text className="text-xs text-muted">0</Text>
                <Text className="text-xs text-muted">50</Text>
                <Text className="text-xs text-muted">100</Text>
              </View>
            </View>
          </View>
          <Text className="text-xs text-muted mt-2">
            {(indicators?.rsi || 0) > 70
              ? '⚠️ Suracheté'
              : (indicators?.rsi || 0) < 30
                ? '⚠️ Survendu'
                : '✓ Neutre'}
          </Text>
        </View>
      )}

      {/* MACD */}
      {indicators?.macd && (
        <View className="p-4 border-b border-border">
          <Text className="text-foreground font-semibold mb-3">MACD</Text>
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-muted">Ligne MACD</Text>
              <Text className="text-foreground font-semibold">{indicators.macd.line.toFixed(4)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Signal</Text>
              <Text className="text-foreground font-semibold">{indicators.macd.signal.toFixed(4)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Histogramme</Text>
              <Text
                className="font-semibold"
                style={{
                  color: indicators.macd.histogram > 0 ? '#22C55E' : '#EF4444',
                }}
              >
                {indicators.macd.histogram.toFixed(4)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Bollinger Bands */}
      {indicators?.bollingerBands && (
        <View className="p-4 border-b border-border">
          <Text className="text-foreground font-semibold mb-3">Bandes de Bollinger</Text>
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-muted">Bande Supérieure</Text>
              <Text className="text-foreground font-semibold">
                ${indicators.bollingerBands.upper.toFixed(2)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Ligne Médiane (SMA)</Text>
              <Text className="text-foreground font-semibold">
                ${indicators.bollingerBands.middle.toFixed(2)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Bande Inférieure</Text>
              <Text className="text-foreground font-semibold">
                ${indicators.bollingerBands.lower.toFixed(2)}
              </Text>
            </View>
            <View className="mt-3 p-2 bg-background rounded">
              <Text className="text-xs text-muted">
                Prix actuel: ${currentPrice.toFixed(2)}
                {currentPrice > indicators.bollingerBands.upper
                  ? ' 📈 Au-dessus de la bande supérieure'
                  : currentPrice < indicators.bollingerBands.lower
                    ? ' 📉 En-dessous de la bande inférieure'
                    : ' ➡️ Entre les bandes'}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Moving Averages */}
      <View className="p-4">
        <Text className="text-foreground font-semibold mb-3">Moyennes Mobiles</Text>
        <View className="space-y-2">
          {indicators?.sma20 && (
            <View className="flex-row justify-between">
              <Text className="text-muted">SMA 20</Text>
              <Text className="text-foreground font-semibold">${indicators.sma20.toFixed(2)}</Text>
            </View>
          )}
          {indicators?.sma50 && (
            <View className="flex-row justify-between">
              <Text className="text-muted">SMA 50</Text>
              <Text className="text-foreground font-semibold">${indicators.sma50.toFixed(2)}</Text>
            </View>
          )}
          {indicators?.ema12 && (
            <View className="flex-row justify-between">
              <Text className="text-muted">EMA 12</Text>
              <Text className="text-foreground font-semibold">${indicators.ema12.toFixed(2)}</Text>
            </View>
          )}
          {indicators?.ema26 && (
            <View className="flex-row justify-between">
              <Text className="text-muted">EMA 26</Text>
              <Text className="text-foreground font-semibold">${indicators.ema26.toFixed(2)}</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
