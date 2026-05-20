/**
 * Coin Detail Screen
 * Shows detailed analysis and metrics for a specific cryptocurrency
 */

import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { useCoinById } from '@/hooks/use-crypto-data';

export default function CoinDetailScreen() {
  const router = useRouter();
  const { coinId } = useLocalSearchParams();
  const [inWatchlist, setInWatchlist] = useState(false);
  
  const numCoinId = typeof coinId === 'string' ? parseInt(coinId, 10) : Array.isArray(coinId) ? parseInt(coinId[0], 10) : 1;
  const { coin, loading, error } = useCoinById(numCoinId);

  useEffect(() => {
    // Check if coin is in watchlist (would be loaded from AsyncStorage in production)
    // For now, just initialize to false
    setInWatchlist(false);
  }, [coin?.id, numCoinId]);

  const handleWatchlistToggle = () => {
    setInWatchlist(!inWatchlist);
    Alert.alert(
      'Watchlist',
      inWatchlist
        ? `${coin?.symbol} retiré de votre watchlist`
        : `${coin?.symbol} ajouté à votre watchlist`,
      [{ text: 'OK' }]
    );
  };

  const formatPrice = (price: number) => {
    if (price >= 1) {
      return `$${price.toFixed(2)}`;
    }
    return `$${price.toFixed(6)}`;
  };

  const formatLargeNumber = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toFixed(0)}`;
  };

  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-lg text-foreground">Chargement...</Text>
      </ScreenContainer>
    );
  }

  if (error || !coin) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-lg font-semibold text-error mb-2">
          Erreur
        </Text>
        <Text className="text-sm text-muted">
          {error || 'Cryptomonnaie non trouvée'}
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-4 bg-primary px-4 py-2 rounded-lg"
        >
          <Text className="text-background font-semibold">Retour</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header with Back Button */}
        <View className="flex-row items-center justify-between mb-6">
          <Pressable
            onPress={() => router.back()}
            className="p-2"
          >
            <Text className="text-primary text-lg">← Retour</Text>
          </Pressable>
          <Text className="text-2xl font-bold text-foreground">
            {coin.symbol}
          </Text>
          <View className="w-8" />
        </View>

        {/* Coin Header */}
        <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
          <Text className="text-4xl font-bold text-foreground mb-2">
            {formatPrice(coin.price)}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text className="text-lg font-semibold text-foreground">
              {coin.name}
            </Text>
            <Text className="text-sm text-muted">
              #{coin.id}
            </Text>
          </View>
        </View>

        {/* Price Changes */}
        <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Variations de Prix
          </Text>
          <View className="gap-2">
            <View className="flex-row justify-between">
              <Text className="text-muted">24 heures</Text>
              <Text className={coin.change24h >= 0 ? 'text-success font-semibold' : 'text-error font-semibold'}>
                {formatChange(coin.change24h)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">7 jours</Text>
              <Text className={coin.change7d >= 0 ? 'text-success font-semibold' : 'text-error font-semibold'}>
                {formatChange(coin.change7d)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">30 jours</Text>
              <Text className={coin.change30d >= 0 ? 'text-success font-semibold' : 'text-error font-semibold'}>
                {formatChange(coin.change30d)}
              </Text>
            </View>
          </View>
        </View>

        {/* Score Analysis */}
        <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Analyse de Croissance
          </Text>
          
          {/* Overall Score */}
          <View className="mb-4 pb-4 border-b border-border">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-muted">Score de Potentiel</Text>
              <Text className="text-2xl font-bold text-primary">
                {coin.score}/100
              </Text>
            </View>
            <View className="h-2 bg-border rounded-full overflow-hidden">
              <View
                className="h-full bg-primary"
                style={{ width: `${coin.score}%` }}
              />
            </View>
          </View>

          {/* Trend */}
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-muted">Tendance</Text>
            <View className={`px-3 py-1 rounded-full ${
              coin.trend === 'bullish' ? 'bg-success/20' :
              coin.trend === 'bearish' ? 'bg-error/20' :
              'bg-muted/20'
            }`}>
              <Text className={`font-semibold ${
                coin.trend === 'bullish' ? 'text-success' :
                coin.trend === 'bearish' ? 'text-error' :
                'text-muted'
              }`}>
                {coin.trend === 'bullish' ? '📈 Bullish' :
                 coin.trend === 'bearish' ? '📉 Bearish' :
                 '➡️ Neutral'}
              </Text>
            </View>
          </View>

          {/* Risk Level */}
          <View className="flex-row justify-between items-center">
            <Text className="text-muted">Niveau de Risque</Text>
            <View className={`px-3 py-1 rounded-full ${
              coin.riskLevel === 'low' ? 'bg-success/20' :
              coin.riskLevel === 'medium' ? 'bg-warning/20' :
              'bg-error/20'
            }`}>
              <Text className={`font-semibold ${
                coin.riskLevel === 'low' ? 'text-success' :
                coin.riskLevel === 'medium' ? 'text-warning' :
                'text-error'
              }`}>
                {coin.riskLevel === 'low' ? '🛡️ Faible' :
                 coin.riskLevel === 'medium' ? '⚠️ Moyen' :
                 '🔥 Élevé'}
              </Text>
            </View>
          </View>
        </View>

        {/* Market Data */}
        <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Données de Marché
          </Text>
          <View className="gap-2">
            <View className="flex-row justify-between">
              <Text className="text-muted">Capitalisation Boursière</Text>
              <Text className="text-foreground font-semibold">
                {formatLargeNumber(coin.marketCap)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Volume 24h</Text>
              <Text className="text-foreground font-semibold">
                {formatLargeNumber(coin.volume24h)}
              </Text>
            </View>
          </View>
        </View>

        {/* Score Factors */}
        <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Facteurs de Score
          </Text>
          <View className="gap-2">
            <View className="flex-row justify-between">
              <Text className="text-muted">Momentum</Text>
              <Text className="text-foreground font-semibold">
                {coin.factors.momentumScore.toFixed(0)}/100
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Volatilité</Text>
              <Text className="text-foreground font-semibold">
                {coin.factors.volatilityScore.toFixed(0)}/100
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Volume</Text>
              <Text className="text-foreground font-semibold">
                {coin.factors.volumeScore.toFixed(0)}/100
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Cap Marché</Text>
              <Text className="text-foreground font-semibold">
                {coin.factors.marketCapScore.toFixed(0)}/100
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Tendance</Text>
              <Text className="text-foreground font-semibold">
                {coin.factors.trendScore.toFixed(0)}/100
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Sentiment</Text>
              <Text className="text-foreground font-semibold">
                {coin.factors.sentimentScore.toFixed(0)}/100
              </Text>
            </View>
          </View>
        </View>

        {/* Watchlist Button */}
        <Pressable
          onPress={handleWatchlistToggle}
          className={`p-4 rounded-lg mb-6 ${
            inWatchlist ? 'bg-primary' : 'bg-border'
          }`}
        >
          <Text className={`text-center font-semibold ${
            inWatchlist ? 'text-background' : 'text-foreground'
          }`}>
            {inWatchlist ? '★ Retirer de la watchlist' : '☆ Ajouter à la watchlist'}
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
