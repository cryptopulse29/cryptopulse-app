/**
 * Composant Contrôles de Filtrage et Tri
 * Permet à l'utilisateur de filtrer, trier et contrôler le nombre de coins affichés
 */

import React from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { SortBy, SortOrder } from '@/lib/services/filter-sort-service';

interface FilterSortControlsProps {
  sortBy: SortBy;
  sortOrder: SortOrder;
  searchQuery: string;
  onlyFavorites: boolean;
  favoriteCount: number;
  totalCount: number;
  displayLimit: number;
  onSortByChange: (sortBy: SortBy) => void;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  onSearchChange: (query: string) => void;
  onToggleFavorites: (onlyFavorites: boolean) => void;
  onDisplayLimitChange: (limit: number) => void;
}

export function FilterSortControls({
  sortBy,
  sortOrder,
  searchQuery,
  onlyFavorites,
  favoriteCount,
  totalCount,
  displayLimit,
  onSortByChange,
  onSortOrderChange,
  onSearchChange,
  onToggleFavorites,
  onDisplayLimitChange,
}: FilterSortControlsProps) {
  const sortOptions: Array<{ label: string; value: SortBy }> = [
    { label: 'Score', value: 'score' },
    { label: 'Prix', value: 'price' },
    { label: 'Volume', value: 'volume' },
    { label: 'Changement 24h', value: 'change24h' },
    { label: 'Nom', value: 'name' },
  ];

  const displayLimitOptions = [100, 500, 1000, 5000];

  return (
    <View className="gap-3 mb-4">
      {/* Barre de Recherche */}
      <View className="flex-row items-center gap-2 px-3 py-2 bg-surface rounded-lg border border-border">
        <Text className="text-lg text-muted">🔍</Text>
        <TextInput
          placeholder="Rechercher un coin..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={onSearchChange}
          className="flex-1 text-foreground"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => onSearchChange('')}>
            <Text className="text-lg text-muted">✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Contrôles de Tri */}
      <View className="gap-2">
        <Text className="text-xs text-muted font-semibold">TRIER PAR</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
          {sortOptions.map(option => (
            <TouchableOpacity
              key={option.value}
              onPress={() => onSortByChange(option.value)}
              className={`px-3 py-2 rounded-full border ${
                sortBy === option.value
                  ? 'bg-primary border-primary'
                  : 'bg-surface border-border'
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  sortBy === option.value ? 'text-background' : 'text-foreground'
                }`}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Ordre de Tri et Favoris */}
      <View className="flex-row gap-2">
        {/* Bouton Ordre de Tri */}
        <TouchableOpacity
          onPress={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="flex-1 flex-row items-center justify-center gap-2 px-3 py-2 bg-surface rounded-lg border border-border"
        >
          <Text className="text-lg">{sortOrder === 'asc' ? '↑' : '↓'}</Text>
          <Text className="text-sm font-semibold text-foreground">
            {sortOrder === 'asc' ? 'Croissant' : 'Décroissant'}
          </Text>
        </TouchableOpacity>

        {/* Bouton Favoris */}
        <TouchableOpacity
          onPress={() => onToggleFavorites(!onlyFavorites)}
          className={`flex-1 flex-row items-center justify-center gap-2 px-3 py-2 rounded-lg border ${
            onlyFavorites
              ? 'bg-primary border-primary'
              : 'bg-surface border-border'
          }`}
        >
          <Text className="text-lg">★</Text>
          <Text
            className={`text-sm font-semibold ${
              onlyFavorites ? 'text-background' : 'text-foreground'
            }`}
          >
            {favoriteCount > 0 ? `${favoriteCount}` : 'Favoris'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Contrôle du Nombre de Coins Affichés */}
      <View className="gap-2">
        <Text className="text-xs text-muted font-semibold">AFFICHER</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
          {displayLimitOptions.map(limit => (
            <TouchableOpacity
              key={limit}
              onPress={() => onDisplayLimitChange(limit)}
              className={`px-3 py-2 rounded-full border ${
                displayLimit === limit
                  ? 'bg-primary border-primary'
                  : 'bg-surface border-border'
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  displayLimit === limit ? 'text-background' : 'text-foreground'
                }`}
              >
                {limit}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Statistiques */}
      <View className="flex-row items-center justify-between px-3 py-2 bg-surface rounded-lg">
        <Text className="text-xs text-muted">
          {onlyFavorites
            ? `${favoriteCount} favoris`
            : `${Math.min(displayLimit, totalCount)} / ${totalCount} coins`}
        </Text>
        <Text className="text-xs text-primary font-semibold">
          Affichage: {onlyFavorites ? favoriteCount : Math.min(displayLimit, totalCount)}
        </Text>
      </View>
    </View>
  );
}
