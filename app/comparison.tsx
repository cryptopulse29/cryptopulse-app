/**
 * Écran de Comparaison Avancée
 * Compare plusieurs coins côte à côte avec statistiques détaillées
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useCryptoData } from '@/hooks/use-crypto-data';
import { CoinScore } from '@/lib/services/analysis';

export default function ComparisonScreen() {
  const router = useRouter();
  const [selectedCoins, setSelectedCoins] = useState<CoinScore[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { coins, refetch } = useCryptoData(100);

  const handleSelectCoin = (coin: CoinScore) => {
    const isSelected = selectedCoins.some(c => c.id === coin.id);
    if (isSelected) {
      setSelectedCoins(selectedCoins.filter(c => c.id !== coin.id));
    } else if (selectedCoins.length < 5) {
      setSelectedCoins([...selectedCoins, coin]);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getComparisonMetrics = () => {
    if (selectedCoins.length === 0) return null;

    const metrics = {
      bestPrice: selectedCoins.reduce((a, b) => (a.price < b.price ? a : b)),
      highestScore: selectedCoins.reduce((a, b) => (a.score > b.score ? a : b)),
      highestVolume: selectedCoins.reduce((a, b) => (a.volume24h > b.volume24h ? a : b)),
      bestChange24h: selectedCoins.reduce((a, b) =>
        a.change24h > b.change24h ? a : b
      ),
      worstChange24h: selectedCoins.reduce((a, b) =>
        a.change24h < b.change24h ? a : b
      ),
    };

    return metrics;
  };

  const metrics = getComparisonMetrics();

  return (
    <ScreenContainer className="p-4">
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#00D9FF"
          />
        }
      >
        {/* Header */}
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-2xl font-bold text-foreground">Comparaison</Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-2xl text-muted">✕</Text>
            </TouchableOpacity>
          </View>
          <Text className="text-sm text-muted">
            Sélectionnez jusqu'à 5 coins pour comparer ({selectedCoins.length}/5)
          </Text>
        </View>

        {/* Coins Sélectionnés */}
        {selectedCoins.length > 0 && (
          <View className="mb-4 gap-2">
            <Text className="text-sm text-muted font-semibold">COINS SÉLECTIONNÉS</Text>
            <View className="flex-row flex-wrap gap-2">
              {selectedCoins.map(coin => (
                <TouchableOpacity
                  key={coin.id}
                  onPress={() => handleSelectCoin(coin)}
                  className="bg-primary px-3 py-2 rounded-full flex-row items-center gap-2"
                >
                  <Text className="text-sm font-semibold text-background">{coin.symbol}</Text>
                  <Text className="text-xs text-background">✕</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Tableau de Comparaison */}
        {selectedCoins.length > 0 && (
          <View className="mb-4 bg-surface rounded-lg p-4 gap-3">
            <Text className="text-lg font-bold text-foreground mb-2">Comparaison</Text>

            {/* Prix */}
            <View className="gap-2">
              <Text className="text-xs text-muted font-semibold">PRIX</Text>
              {selectedCoins.map(coin => (
                <View key={coin.id} className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground font-semibold">{coin.symbol}</Text>
                  <Text className="text-sm text-primary font-bold">
                    ${coin.price.toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>

            {/* Score */}
            <View className="gap-2 pt-2 border-t border-border">
              <Text className="text-xs text-muted font-semibold">SCORE</Text>
              {selectedCoins.map(coin => (
                <View key={coin.id} className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground font-semibold">{coin.symbol}</Text>
                  <Text
                    className={`text-sm font-bold ${
                      coin.score > 70
                        ? 'text-success'
                        : coin.score > 40
                          ? 'text-warning'
                          : 'text-error'
                    }`}
                  >
                    {coin.score.toFixed(0)}/100
                  </Text>
                </View>
              ))}
            </View>

            {/* Changement 24h */}
            <View className="gap-2 pt-2 border-t border-border">
              <Text className="text-xs text-muted font-semibold">CHANGEMENT 24h</Text>
              {selectedCoins.map(coin => (
                <View key={coin.id} className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground font-semibold">{coin.symbol}</Text>
                  <Text
                    className={`text-sm font-bold ${
                      coin.change24h > 0 ? 'text-success' : 'text-error'
                    }`}
                  >
                    {coin.change24h > 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                  </Text>
                </View>
              ))}
            </View>

            {/* Volume 24h */}
            <View className="gap-2 pt-2 border-t border-border">
              <Text className="text-xs text-muted font-semibold">VOLUME 24h</Text>
              {selectedCoins.map(coin => (
                <View key={coin.id} className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground font-semibold">{coin.symbol}</Text>
                  <Text className="text-sm text-foreground">
                    ${(coin.volume24h / 1000000000).toFixed(2)}B
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Statistiques Comparatives */}
        {metrics && (
          <View className="mb-4 bg-primary/10 rounded-lg p-4 gap-2">
            <Text className="text-sm font-bold text-primary mb-2">STATISTIQUES</Text>
            <Text className="text-xs text-primary">
              🏆 Meilleur score : <Text className="font-bold">{metrics.highestScore.symbol}</Text>
            </Text>
            <Text className="text-xs text-primary">
              💰 Prix le plus bas : <Text className="font-bold">{metrics.bestPrice.symbol}</Text>
            </Text>
            <Text className="text-xs text-primary">
              📊 Plus haut volume : <Text className="font-bold">{metrics.highestVolume.symbol}</Text>
            </Text>
            <Text className="text-xs text-success">
              ↑ Meilleure hausse 24h : <Text className="font-bold">{metrics.bestChange24h.symbol}</Text>
            </Text>
            <Text className="text-xs text-error">
              ↓ Pire baisse 24h : <Text className="font-bold">{metrics.worstChange24h.symbol}</Text>
            </Text>
          </View>
        )}

        {/* Liste des Coins pour Sélection */}
        <View className="gap-2 mb-4">
          <Text className="text-sm text-muted font-semibold">
            {selectedCoins.length > 0 ? 'AJOUTER D\'AUTRES COINS' : 'SÉLECTIONNER DES COINS'}
          </Text>
          <FlatList
            data={coins}
            keyExtractor={item => item.id.toString()}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleSelectCoin(item)}
                className={`p-3 rounded-lg border mb-2 flex-row justify-between items-center ${
                  selectedCoins.some(c => c.id === item.id)
                    ? 'bg-primary/20 border-primary'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-center gap-2">
                  <Text
                    className={`text-sm font-bold ${
                      selectedCoins.some(c => c.id === item.id)
                        ? 'text-primary'
                        : 'text-foreground'
                    }`}
                  >
                    {item.symbol}
                  </Text>
                  <Text className="text-xs text-muted">{item.name}</Text>
                </View>
                <Text
                  className={`text-sm font-semibold ${
                    item.change24h > 0 ? 'text-success' : 'text-error'
                  }`}
                >
                  {item.change24h > 0 ? '+' : ''}{item.change24h.toFixed(2)}%
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
