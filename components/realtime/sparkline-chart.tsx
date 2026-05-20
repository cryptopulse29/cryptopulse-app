/**
 * Composant Sparkline Chart
 * Mini graphique animé montrant la tendance des 24 dernières heures
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, TouchableOpacity } from 'react-native';
import Svg, { Polyline, Circle } from 'react-native-svg';

interface SparklineChartProps {
  symbol: string;
  data?: number[]; // Données de prix pour les 24 dernières heures
  height?: number;
  width?: number;
  isUp?: boolean;
  onPress?: () => void;
}

export function SparklineChart({
  symbol,
  data = generateMockData(),
  height = 40,
  width = 100,
  isUp = true,
  onPress,
}: SparklineChartProps) {
  const animationValue = useRef(new Animated.Value(0)).current;

  // Générer les points du graphique
  const points = generatePoints(data, width, height);
  const pathString = generatePathString(points);

  // Animer l'apparition du graphique
  useEffect(() => {
    Animated.timing(animationValue, {
      toValue: 1,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [animationValue]);

  const strokeColor = isUp ? '#4ADE80' : '#F87171'; // Green or Red
  const fillOpacity = isUp ? 0.1 : 0.05;

  const ChartContent = (
    <Svg height={height} width={width} viewBox={`0 0 ${width} ${height}`}>
      {/* Ligne du graphique */}
      <Polyline
        points={pathString}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Point final (dernier prix) */}
      {points.length > 0 && (
        <Circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="2"
          fill={strokeColor}
        />
      )}
    </Svg>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={{ height, width, overflow: 'hidden' }}
        activeOpacity={0.7}
      >
        <View style={{ height, width, overflow: 'hidden' }}>
          {ChartContent}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={{ height, width, overflow: 'hidden' }}>
      {ChartContent}
    </View>
  );
}

/**
 * Générer des points pour le graphique
 */
function generatePoints(
  data: number[],
  width: number,
  height: number
): Array<{ x: number; y: number }> {
  if (data.length === 0) return [];

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const padding = 2;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  return data.map((value, index) => ({
    x: padding + (index / (data.length - 1)) * usableWidth,
    y: padding + ((max - value) / range) * usableHeight,
  }));
}

/**
 * Générer la chaîne de points pour SVG Polyline
 */
function generatePathString(points: Array<{ x: number; y: number }>): string {
  return points.map(p => `${p.x},${p.y}`).join(' ');
}

/**
 * Générer des données fictives pour le graphique
 */
function generateMockData(): number[] {
  const data: number[] = [];
  let value = 100;

  for (let i = 0; i < 24; i++) {
    const change = (Math.random() - 0.5) * 10;
    value = Math.max(50, Math.min(150, value + change));
    data.push(value);
  }

  return data;
}

/**
 * Composant Sparkline Compact pour les listes
 */
interface CompactSparklineProps {
  symbol: string;
  isUp?: boolean;
  onPress?: () => void;
}

export function CompactSparkline({ symbol, isUp = true, onPress }: CompactSparklineProps) {
  return (
    <SparklineChart
      symbol={symbol}
      height={30}
      width={60}
      isUp={isUp}
      onPress={onPress}
    />
  );
}
