/**
 * Favorites List Component
 * Shows favorite coins with priority notification settings
 */

import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, FlatList, Modal, TextInput } from 'react-native';
import { useFavorites } from '@/hooks/use-favorites';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import { cn } from '@/lib/utils';

interface FavoritesListProps {
  onCoinSelect?: (coinSymbol: string) => void;
}

export function FavoritesList({ onCoinSelect }: FavoritesListProps) {
  const { favorites, priorityFavorites, loading, toggleFavorite, setPriority, addNotes } =
    useFavorites();
  const { sendPriceAlert } = usePushNotifications();
  const [selectedCoin, setSelectedCoin] = useState<string | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');

  const handleTogglePriority = async (coinSymbol: string, currentPriority: boolean) => {
    try {
      await setPriority(coinSymbol, !currentPriority);
    } catch (error) {
      console.error('Error toggling priority:', error);
    }
  };

  const handleAddNote = async () => {
    if (selectedCoin && noteText.trim()) {
      try {
        await addNotes(selectedCoin, noteText);
        setShowNoteModal(false);
        setNoteText('');
      } catch (error) {
        console.error('Error adding note:', error);
      }
    }
  };

  const handleRemoveFavorite = async (coinSymbol: string) => {
    try {
      await toggleFavorite(coinSymbol, '');
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-muted">Chargement des favoris...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {/* Priority Favorites Section */}
      {priorityFavorites.length > 0 && (
        <View className="bg-surface border-b border-border p-4">
          <Text className="text-foreground font-semibold mb-3">⭐ Favoris Prioritaires</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
            {priorityFavorites.map((coin) => (
              <Pressable
                key={coin.id}
                onPress={() => onCoinSelect?.(coin.coinSymbol)}
                className="bg-primary rounded-lg px-4 py-2 mr-2"
              >
                <Text className="text-background font-semibold">{coin.coinSymbol}</Text>
                {coin.notes && (
                  <Text className="text-background text-xs mt-1 opacity-80">{coin.notes}</Text>
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* All Favorites List */}
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onCoinSelect?.(item.coinSymbol)}
            className="bg-surface border-b border-border p-4 flex-row justify-between items-center"
          >
            <View className="flex-1">
              <View className="flex-row items-center gap-2 mb-1">
                <Text className="text-foreground font-semibold text-lg">
                  {item.coinSymbol}
                </Text>
                {item.isPriority && <Text className="text-primary">⭐</Text>}
              </View>
              <Text className="text-muted text-sm">{item.coinName}</Text>
              {item.notes && (
                <Text className="text-muted text-xs mt-1 italic">📝 {item.notes}</Text>
              )}
              <Text className="text-muted text-xs mt-1">
                Ajouté le {new Date(item.addedAt).toLocaleDateString('fr-FR')}
              </Text>
            </View>

            {/* Actions */}
            <View className="flex-row gap-2 ml-4">
              <Pressable
                onPress={() => {
                  setSelectedCoin(item.coinSymbol);
                  setShowNoteModal(true);
                }}
                className="p-2"
              >
                <Text className="text-primary">📝</Text>
              </Pressable>

              <Pressable
                onPress={() => handleTogglePriority(item.coinSymbol, item.isPriority)}
                className="p-2"
              >
                <Text className={item.isPriority ? 'text-primary' : 'text-muted'}>⭐</Text>
              </Pressable>

              <Pressable
                onPress={() => handleRemoveFavorite(item.coinSymbol)}
                className="p-2"
              >
                <Text className="text-error">✕</Text>
              </Pressable>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center p-6">
            <Text className="text-muted text-center">Aucun favori</Text>
            <Text className="text-muted text-xs text-center mt-2">
              Marquez des pièces comme favoris pour les suivre
            </Text>
          </View>
        }
      />

      {/* Note Modal */}
      <Modal visible={showNoteModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 items-center justify-center">
          <View className="bg-surface rounded-lg p-6 w-4/5 max-w-sm">
            <Text className="text-foreground font-semibold text-lg mb-4">
              Ajouter une note pour {selectedCoin}
            </Text>

            <TextInput
              placeholder="Entrez votre note..."
              placeholderTextColor="#999"
              value={noteText}
              onChangeText={setNoteText}
              multiline
              numberOfLines={4}
              className="bg-background border border-border rounded p-3 text-foreground mb-4"
            />

            <View className="flex-row gap-2">
              <Pressable
                onPress={() => {
                  setShowNoteModal(false);
                  setNoteText('');
                }}
                className="flex-1 bg-border rounded py-2 items-center"
              >
                <Text className="text-foreground font-semibold">Annuler</Text>
              </Pressable>

              <Pressable
                onPress={handleAddNote}
                className="flex-1 bg-primary rounded py-2 items-center"
              >
                <Text className="text-background font-semibold">Enregistrer</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
