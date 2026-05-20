/**
 * Composant Modal avec Graphique Interactif
 * Affiche les prix sur différentes périodes (24h, 1w, 1m)
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { chartDataService, ChartPeriod, ChartData } from '@/lib/services/chart-data-service';

interface ChartModalProps {
  visible: boolean;
  symbol: string;
  name: string;
  currentPrice: number;
  onClose: () => void;
}

export function ChartModal({
  visible,
  symbol,
  name,
  currentPrice,
  onClose,
}: ChartModalProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<ChartPeriod>('24h');
  const [chartData, setChartData] = useState<ChartData | null>(null);

  useEffect(() => {
    if (visible) {
      const data = chartDataService.generateChartData(symbol, currentPrice, selectedPeriod);
      setChartData(data);
    }
  }, [visible, selectedPeriod, symbol, currentPrice]);

  const handlePeriodChange = (period: ChartPeriod) => {
    setSelectedPeriod(period);
  };

  if (!chartData) return null;

  const screenWidth = Dimensions.get('window').width;
  const chartHeight = 250;
  const normalizedData = chartDataService.getNormalizedData(chartData);
  const chartColor = chartDataService.getChartColor(chartData.changePercent);

  // Générer les points du graphique
  const chartPoints = normalizedData.map((value, index) => {
    const x = (index / (normalizedData.length - 1)) * (screenWidth - 40);
    const y = chartHeight - (value / 100) * (chartHeight - 40);
    return { x, y, value };
  });

  // Créer le chemin SVG pour la ligne
  const pathData = chartPoints
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ');

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-background rounded-t-3xl p-6 gap-4 max-h-[90%]">
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-xl font-bold text-foreground">
                  {symbol} - {name}
                </Text>
                <Text className="text-sm text-muted">Graphique de prix</Text>
              </View>
              <TouchableOpacity onPress={onClose}>
                <Text className="text-2xl text-muted">✕</Text>
              </TouchableOpacity>
            </View>

            {/* Prix Actuel */}
            <View className="bg-surface rounded-lg p-4 mb-4">
              <Text className="text-sm text-muted mb-1">Prix Actuel</Text>
              <View className="flex-row items-baseline gap-2">
                <Text className="text-3xl font-bold text-foreground">
                  ${currentPrice.toFixed(2)}
                </Text>
                <Text
                  className={`text-lg font-semibold ${
                    chartData.changePercent > 0 ? 'text-success' : 'text-error'
                  }`}
                >
                  {chartData.changePercent > 0 ? '+' : ''}
                  {chartData.changePercent.toFixed(2)}%
                </Text>
              </View>
            </View>

            {/* Sélection de Période */}
            <View className="flex-row gap-2 mb-4">
              {(['24h', '1w', '1m'] as const).map(period => (
                <TouchableOpacity
                  key={period}
                  onPress={() => handlePeriodChange(period)}
                  className={`flex-1 py-2 rounded-lg items-center border ${
                    selectedPeriod === period
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      selectedPeriod === period ? 'text-background' : 'text-foreground'
                    }`}
                  >
                    {period === '24h' ? '24h' : period === '1w' ? '1 Semaine' : '1 Mois'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Graphique ASCII Simple */}
            <View className="bg-surface rounded-lg p-4 mb-4 overflow-hidden">
              <View
                style={{
                  height: chartHeight,
                  backgroundColor: '#1e2022',
                  borderRadius: 8,
                  position: 'relative',
                  marginBottom: 16,
                }}
              >
                {/* Grille de fond */}
                <View className="absolute inset-0 flex-row">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <View
                      key={i}
                      className="flex-1 border-r border-border/30"
                      style={{ height: '100%' }}
                    />
                  ))}
                </View>

                {/* Graphique en barres */}
                <View className="absolute inset-0 flex-row items-flex-end justify-around px-2 py-2">
                  {normalizedData.map((value, index) => (
                    <View
                      key={index}
                      style={{
                        height: `${value}%`,
                        width: `${100 / normalizedData.length - 2}%`,
                        backgroundColor: chartColor,
                        borderRadius: 2,
                        opacity: 0.7,
                      }}
                    />
                  ))}
                </View>
              </View>

              {/* Légende des axes */}
              <View className="flex-row justify-between text-xs">
                <Text className="text-xs text-muted">
                  Min: ${chartData.minPrice.toFixed(2)}
                </Text>
                <Text className="text-xs text-muted">
                  Moy: ${chartData.avgPrice.toFixed(2)}
                </Text>
                <Text className="text-xs text-muted">
                  Max: ${chartData.maxPrice.toFixed(2)}
                </Text>
              </View>
            </View>

            {/* Statistiques */}
            <View className="bg-surface rounded-lg p-4 gap-3 mb-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Variation</Text>
                <Text
                  className={`text-sm font-bold ${
                    chartData.changePercent > 0 ? 'text-success' : 'text-error'
                  }`}
                >
                  {chartData.changePercent > 0 ? '+' : ''}
                  {chartData.changePercent.toFixed(2)}%
                </Text>
              </View>

              <View className="flex-row justify-between items-center border-t border-border pt-3">
                <Text className="text-sm text-muted">Prix Min</Text>
                <Text className="text-sm font-semibold text-foreground">
                  ${chartData.minPrice.toFixed(2)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center border-t border-border pt-3">
                <Text className="text-sm text-muted">Prix Max</Text>
                <Text className="text-sm font-semibold text-foreground">
                  ${chartData.maxPrice.toFixed(2)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center border-t border-border pt-3">
                <Text className="text-sm text-muted">Prix Moyen</Text>
                <Text className="text-sm font-semibold text-foreground">
                  ${chartData.avgPrice.toFixed(2)}
                </Text>
              </View>
            </View>

            {/* Bouton Fermer */}
            <TouchableOpacity
              onPress={onClose}
              className="bg-primary py-3 rounded-lg items-center mb-4"
            >
              <Text className="text-background font-semibold">Fermer</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
