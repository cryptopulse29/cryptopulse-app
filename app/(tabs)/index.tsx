/**
 * Home Screen - CryptoPulse Dashboard
 * Displays all coins with real-time prices, filtering, sorting, and favorites
 */

import { FlatList, RefreshControl, Text, View } from 'react-native';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { CoinCardRealtime } from '@/components/realtime/coin-card-realtime';
import { FilterSortControls } from '@/components/realtime/filter-sort-controls';
import { MarketStats } from '@/components/crypto/market-stats';
import { useCryptoData } from '@/hooks/use-crypto-data';
import { realtimePriceService } from '@/lib/services/realtime-price-service';
import { FilterSortService, SortBy, SortOrder } from '@/lib/services/filter-sort-service';
import { useFavorites } from '@/hooks/use-favorites';

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>('score');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [displayLimit, setDisplayLimit] = useState(100);

  // Charger les cryptomonnaies selon la limite d'affichage
  const { coins, globalMetrics, loading, error, refetch } = useCryptoData(displayLimit);
  const { favorites, isFavorite: isFavoriteFn, toggleFavorite: toggleFavoriteFn } = useFavorites();

  // Créer un Set des symboles favoris pour les performances
  const favoriteSymbols = useMemo(() => {
    return new Set(favorites.map(fav => fav.coinSymbol));
  }, [favorites]);

  // Initialiser les prix en temps réel pour tous les coins
  useEffect(() => {
    coins.forEach((coin) => {
      if (!realtimePriceService.getPrice(coin.symbol)) {
        realtimePriceService.initializeCoin(
          coin.symbol,
          coin.price,
          coin.score
        );
      }
      realtimePriceService.startRealtimeUpdates(coin.symbol, 2000);
    });

    return () => {
      coins.forEach((coin) => {
        realtimePriceService.stopRealtimeUpdates(coin.symbol);
      });
    };
  }, [coins]);

  // Filtrer et trier les coins
  const filteredCoins = useMemo(() => {
    return FilterSortService.filterAndSort(coins, {
      sortBy,
      sortOrder,
      searchQuery,
      onlyFavorites,
      favoriteIds: new Set(favorites.map(f => parseInt(f.id.split('_')[1] || '0'))),
    });
  }, [coins, sortBy, sortOrder, searchQuery, onlyFavorites, favorites]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCoinPress = (coinId: number) => {
    router.push({
      pathname: '/coin-detail',
      params: { coinId },
    });
  };

  const handleToggleFavorite = async (coinId: number, symbol: string, name: string) => {
    await toggleFavoriteFn(symbol, name);
  };

  const renderHeader = () => (
    <View className="mb-4">
      {/* Title */}
      <View className="mb-4">
        <Text className="text-3xl font-bold text-foreground">
          CryptoPulse
        </Text>
        <Text className="text-sm text-muted mt-1">
          Toutes les cryptomonnaies du marché
        </Text>
      </View>

      {/* Market Stats */}
      <MarketStats metrics={globalMetrics} loading={loading} />

      {/* Filter and Sort Controls */}
      <View className="mt-4">
        <FilterSortControls
          sortBy={sortBy}
          sortOrder={sortOrder}
          searchQuery={searchQuery}
          onlyFavorites={onlyFavorites}
          favoriteCount={favorites.length}
          totalCount={coins.length}
          displayLimit={displayLimit}
          onSortByChange={setSortBy}
          onSortOrderChange={setSortOrder}
          onSearchChange={setSearchQuery}
          onToggleFavorites={setOnlyFavorites}
          onDisplayLimitChange={setDisplayLimit}
        />
      </View>

      {/* Section Title */}
      <View className="mb-3">
        <Text className="text-lg font-semibold text-foreground">
          {onlyFavorites ? 'Mes Favoris' : 'Tous les Coins'}
        </Text>
        <Text className="text-xs text-muted">
          {filteredCoins.length} coin{filteredCoins.length > 1 ? 's' : ''} • Prix en temps réel
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View className="flex-1 items-center justify-center py-12">
      {error ? (
        <>
          <Text className="text-lg font-semibold text-error mb-2">
            Erreur de chargement
          </Text>
          <Text className="text-sm text-muted text-center px-4">
            {error}
          </Text>
          <Text className="text-xs text-muted mt-4">
            Vérifiez votre connexion et réessayez
          </Text>
        </>
      ) : loading ? (
        <>
          <Text className="text-lg font-semibold text-foreground mb-2">
            Chargement...
          </Text>
          <Text className="text-sm text-muted">
            Récupération des données du marché
          </Text>
        </>
      ) : filteredCoins.length === 0 ? (
        <>
          <Text className="text-lg font-semibold text-foreground mb-2">
            Aucune cryptomonnaie trouvée
          </Text>
          <Text className="text-sm text-muted">
            {onlyFavorites
              ? 'Ajoutez des coins à vos favoris'
              : 'Essayez une autre recherche'}
          </Text>
        </>
      ) : (
        <>
          <Text className="text-lg font-semibold text-foreground mb-2">
            Aucune donnée
          </Text>
          <Text className="text-sm text-muted">
            Aucune cryptomonnaie trouvée
          </Text>
        </>
      )}
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <FlatList
        data={filteredCoins}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View className="flex-row items-center gap-2 mb-3">
            {/* Bouton Favori */}
            <Text
              className="text-xl"
              onPress={() => handleToggleFavorite(item.id, item.symbol, item.name)}
            >
              {favoriteSymbols.has(item.symbol) ? '★' : '☆'}
            </Text>

            {/* Carte du Coin */}
            <View className="flex-1">
              <CoinCardRealtime
                symbol={item.symbol}
                name={item.name}
                initialPrice={item.price}
                initialScore={item.score}
                volume24h={item.volume24h}
                onPress={() => handleCoinPress(item.id)}
              />
            </View>
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        scrollEnabled={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#00D9FF"
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
        initialNumToRender={20}
        maxToRenderPerBatch={30}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews={true}
      />
    </ScreenContainer>
  );
}
