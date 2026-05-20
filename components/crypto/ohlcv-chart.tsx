/**
 * OHLCV Chart Component
 * Displays interactive candlestick charts with period selector
 */

import React, { useState, useMemo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { cn } from '@/lib/utils';
import { type OHLCV } from '@/lib/services/technical-indicators';

type ChartPeriod = '1h' | '4h' | '1d' | '1w' | '1m';

interface OHLCVChartProps {
  data: OHLCV[];
  coinSymbol: string;
  coinName: string;
  currentPrice: number;
}

const PERIODS: { label: string; value: ChartPeriod; hours: number }[] = [
  { label: '1h', value: '1h', hours: 1 },
  { label: '4h', value: '4h', hours: 4 },
  { label: '1d', value: '1d', hours: 24 },
  { label: '1w', value: '1w', hours: 168 },
  { label: '1m', value: '1m', hours: 720 },
];

export function OHLCVChart({ data, coinSymbol, coinName, currentPrice }: OHLCVChartProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<ChartPeriod>('1d');
  const screenWidth = Dimensions.get('window').width;

  // Filter data based on selected period
  const filteredData = useMemo(() => {
    const period = PERIODS.find((p) => p.value === selectedPeriod);
    if (!period) return data;

    const cutoffTime = Date.now() - period.hours * 3600000;
    return data.filter((d) => d.timestamp >= cutoffTime);
  }, [data, selectedPeriod]);

  // Prepare chart data
  const chartData = useMemo(() => {
    if (filteredData.length === 0) {
      return {
        labels: [],
        datasets: [{ data: [0] }],
      };
    }

    // Sample data if too many points (max 12 points for readability)
    const step = Math.max(1, Math.floor(filteredData.length / 12));
    const sampledData = filteredData.filter((_, i) => i % step === 0);

    return {
      labels: sampledData.map((d) => {
        const date = new Date(d.timestamp);
        return selectedPeriod === '1h' || selectedPeriod === '4h'
          ? date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
          : date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' });
      }),
      datasets: [
        {
          data: sampledData.map((d) => d.close),
          strokeWidth: 2,
          color: (opacity = 1) => `rgba(10, 126, 164, ${opacity})`,
          withDots: true,
        },
      ],
    };
  }, [filteredData, selectedPeriod]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (filteredData.length === 0) {
      return { high: 0, low: 0, change: 0, changePercent: 0 };
    }

    const closes = filteredData.map((d) => d.close);
    const high = Math.max(...closes);
    const low = Math.min(...closes);
    const open = filteredData[0].open;
    const close = filteredData[filteredData.length - 1].close;
    const change = close - open;
    const changePercent = (change / open) * 100;

    return { high, low, change, changePercent };
  }, [filteredData]);

  return (
    <View className="bg-surface rounded-lg border border-border p-4">
      {/* Header */}
      <View className="mb-4">
        <View className="flex-row justify-between items-start mb-2">
          <View>
            <Text className="text-foreground font-semibold text-lg">{coinSymbol}</Text>
            <Text className="text-muted text-sm">{coinName}</Text>
          </View>
          <View className="items-end">
            <Text className="text-foreground font-bold text-2xl">${currentPrice.toFixed(2)}</Text>
            <Text
              className="font-semibold text-sm"
              style={{
                color: stats.change >= 0 ? '#22C55E' : '#EF4444',
              }}
            >
              {stats.change >= 0 ? '+' : ''}{stats.change.toFixed(2)} ({stats.changePercent.toFixed(2)}%)
            </Text>
          </View>
        </View>
      </View>

      {/* Period Selector */}
      <View className="flex-row gap-2 mb-4">
        {PERIODS.map((period) => (
          <Pressable
            key={period.value}
            onPress={() => setSelectedPeriod(period.value)}
            className={cn(
              'px-3 py-1 rounded',
              selectedPeriod === period.value
                ? 'bg-primary'
                : 'bg-background border border-border'
            )}
          >
            <Text
              className={cn(
                'text-sm font-semibold',
                selectedPeriod === period.value ? 'text-background' : 'text-muted'
              )}
            >
              {period.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Chart */}
      {chartData.datasets[0].data.length > 0 ? (
        <View className="mb-4 -mx-4">
          <LineChart
            data={chartData}
            width={screenWidth - 32}
            height={220}
            chartConfig={{
              backgroundColor: '#151718',
              backgroundGradientFrom: '#151718',
              backgroundGradientTo: '#151718',
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(156, 163, 175, ${opacity})`,
              style: {
                borderRadius: 8,
              },
              propsForDots: {
                r: '4',
                strokeWidth: '2',
                stroke: '#0a7ea4',
              },
            }}
            bezier
            style={{
              borderRadius: 8,
            }}
          />
        </View>
      ) : (
        <View className="h-56 items-center justify-center bg-background rounded">
          <Text className="text-muted">Données insuffisantes pour le graphique</Text>
        </View>
      )}

      {/* Statistics */}
      <View className="bg-background rounded p-3 gap-2">
        <View className="flex-row justify-between">
          <Text className="text-muted text-sm">Haut (24h)</Text>
          <Text className="text-foreground font-semibold">${stats.high.toFixed(2)}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-muted text-sm">Bas (24h)</Text>
          <Text className="text-foreground font-semibold">${stats.low.toFixed(2)}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-muted text-sm">Variation</Text>
          <Text
            className="font-semibold"
            style={{
              color: stats.change >= 0 ? '#22C55E' : '#EF4444',
            }}
          >
            {stats.change >= 0 ? '+' : ''}{stats.change.toFixed(2)} ({stats.changePercent.toFixed(2)}%)
          </Text>
        </View>
      </View>

      {/* Info */}
      <Text className="text-muted text-xs mt-3 text-center">
        Données mises à jour toutes les heures
      </Text>
    </View>
  );
}
