/**
 * Écran Portefeuille
 * Affiche les positions et les statistiques du portefeuille
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  Alert,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { usePortfolio } from '@/hooks/use-portfolio';
import { useColors } from '@/hooks/use-colors';

export default function PortfolioScreen() {
  const colors = useColors();
  const {
    positions,
    stats,
    loading,
    addPosition,
    removePosition,
    updateCurrentPrices,
  } = usePortfolio();

  const [showAddModal, setShowAddModal] = useState(false);
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [notes, setNotes] = useState('');

  // Simuler les mises à jour de prix
  useEffect(() => {
    const interval = setInterval(() => {
      const priceMap: Record<string, number> = {};
      positions.forEach(pos => {
        // Variation aléatoire ±5%
        const change = (Math.random() - 0.5) * 0.1;
        priceMap[pos.symbol] = pos.currentPrice * (1 + change);
      });
      if (Object.keys(priceMap).length > 0) {
        updateCurrentPrices(priceMap);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [positions, updateCurrentPrices]);

  const handleAddPosition = async () => {
    if (!symbol || !name || !quantity || !buyPrice) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    try {
      await addPosition(symbol.toUpperCase(), name, parseFloat(quantity), parseFloat(buyPrice), notes);
      setSymbol('');
      setName('');
      setQuantity('');
      setBuyPrice('');
      setNotes('');
      setShowAddModal(false);
      Alert.alert('Succès', 'Position ajoutée au portefeuille');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'ajouter la position');
    }
  };

  const handleDeletePosition = (id: string) => {
    Alert.alert('Confirmation', 'Êtes-vous sûr de vouloir supprimer cette position ?', [
      { text: 'Annuler', onPress: () => {} },
      {
        text: 'Supprimer',
        onPress: async () => {
          await removePosition(id);
        },
      },
    ]);
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-foreground">Chargement du portefeuille...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="flex-1">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">Portefeuille</Text>
          <Text className="text-sm text-muted">Suivi de vos positions</Text>
        </View>

        {/* Statistiques Globales */}
        {stats && (
          <View className="bg-surface rounded-lg p-4 mb-6 gap-4">
            <View>
              <Text className="text-sm text-muted mb-1">Valeur Totale</Text>
              <Text className="text-3xl font-bold text-foreground">
                ${stats.totalValue.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row gap-4">
              <View className="flex-1">
                <Text className="text-xs text-muted mb-1">Investi</Text>
                <Text className="text-lg font-semibold text-foreground">
                  ${stats.totalInvested.toFixed(2)}
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-xs text-muted mb-1">Gain/Perte</Text>
                <Text
                  className={`text-lg font-semibold ${
                    stats.totalGainLoss > 0 ? 'text-success' : 'text-error'
                  }`}
                >
                  {stats.totalGainLoss > 0 ? '+' : ''}${stats.totalGainLoss.toFixed(2)}
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-xs text-muted mb-1">Rendement</Text>
                <Text
                  className={`text-lg font-semibold ${
                    stats.totalGainLossPercent > 0 ? 'text-success' : 'text-error'
                  }`}
                >
                  {stats.totalGainLossPercent > 0 ? '+' : ''}
                  {stats.totalGainLossPercent.toFixed(2)}%
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Meilleur et Pire Performer */}
        {stats && (stats.bestPerformer || stats.worstPerformer) && (
          <View className="flex-row gap-3 mb-6">
            {stats.bestPerformer && (
              <View className="flex-1 bg-success/10 rounded-lg p-3 border border-success/30">
                <Text className="text-xs text-muted mb-1">Meilleur</Text>
                <Text className="text-sm font-bold text-success">{stats.bestPerformer.symbol}</Text>
                <Text className="text-xs text-success">
                  +{(((stats.bestPerformer.currentPrice - stats.bestPerformer.buyPrice) / stats.bestPerformer.buyPrice) * 100).toFixed(2)}%
                </Text>
              </View>
            )}

            {stats.worstPerformer && (
              <View className="flex-1 bg-error/10 rounded-lg p-3 border border-error/30">
                <Text className="text-xs text-muted mb-1">Pire</Text>
                <Text className="text-sm font-bold text-error">{stats.worstPerformer.symbol}</Text>
                <Text className="text-xs text-error">
                  {(((stats.worstPerformer.currentPrice - stats.worstPerformer.buyPrice) / stats.worstPerformer.buyPrice) * 100).toFixed(2)}%
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Liste des Positions */}
        {positions.length > 0 ? (
          <View className="mb-6">
            <Text className="text-lg font-bold text-foreground mb-3">Vos Positions</Text>
            <FlatList
              scrollEnabled={false}
              data={positions}
              keyExtractor={item => item.id}
              renderItem={({ item }) => {
                const gainLoss = item.quantity * (item.currentPrice - item.buyPrice);
                const gainLossPercent =
                  ((item.currentPrice - item.buyPrice) / item.buyPrice) * 100;
                const totalValue = item.quantity * item.currentPrice;

                return (
                  <TouchableOpacity
                    onLongPress={() => handleDeletePosition(item.id)}
                    className="bg-surface rounded-lg p-4 mb-3 border border-border"
                  >
                    <View className="flex-row justify-between items-start mb-3">
                      <View>
                        <Text className="text-lg font-bold text-foreground">{item.symbol}</Text>
                        <Text className="text-xs text-muted">{item.name}</Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-lg font-bold text-foreground">
                          ${totalValue.toFixed(2)}
                        </Text>
                        <Text
                          className={`text-sm font-semibold ${
                            gainLoss > 0 ? 'text-success' : 'text-error'
                          }`}
                        >
                          {gainLoss > 0 ? '+' : ''}${gainLoss.toFixed(2)}
                        </Text>
                      </View>
                    </View>

                    <View className="flex-row justify-between items-center pt-3 border-t border-border">
                      <View>
                        <Text className="text-xs text-muted">Quantité</Text>
                        <Text className="text-sm font-semibold text-foreground">
                          {item.quantity.toFixed(4)}
                        </Text>
                      </View>

                      <View>
                        <Text className="text-xs text-muted">Prix d\'achat</Text>
                        <Text className="text-sm font-semibold text-foreground">
                          ${item.buyPrice.toFixed(2)}
                        </Text>
                      </View>

                      <View>
                        <Text className="text-xs text-muted">Prix actuel</Text>
                        <Text className="text-sm font-semibold text-foreground">
                          ${item.currentPrice.toFixed(2)}
                        </Text>
                      </View>

                      <View>
                        <Text className="text-xs text-muted">Rendement</Text>
                        <Text
                          className={`text-sm font-semibold ${
                            gainLossPercent > 0 ? 'text-success' : 'text-error'
                          }`}
                        >
                          {gainLossPercent > 0 ? '+' : ''}
                          {gainLossPercent.toFixed(2)}%
                        </Text>
                      </View>
                    </View>

                    {item.notes && (
                      <Text className="text-xs text-muted mt-3 italic">Note: {item.notes}</Text>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        ) : (
          <View className="bg-surface rounded-lg p-6 items-center mb-6">
            <Text className="text-lg text-muted mb-3">Aucune position</Text>
            <Text className="text-sm text-muted text-center">
              Ajoutez vos premières positions pour commencer à suivre votre portefeuille
            </Text>
          </View>
        )}

        {/* Bouton Ajouter */}
        <TouchableOpacity
          onPress={() => setShowAddModal(true)}
          className="bg-primary py-3 rounded-lg items-center"
        >
          <Text className="text-background font-semibold">+ Ajouter une Position</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Ajouter Position */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-3xl p-6 gap-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-foreground">Ajouter une Position</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text className="text-2xl text-muted">✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                placeholder="Symbole (ex: BTC)"
                placeholderTextColor={colors.muted}
                value={symbol}
                onChangeText={setSymbol}
                className="bg-surface border border-border rounded-lg p-3 text-foreground mb-3"
              />

              <TextInput
                placeholder="Nom (ex: Bitcoin)"
                placeholderTextColor={colors.muted}
                value={name}
                onChangeText={setName}
                className="bg-surface border border-border rounded-lg p-3 text-foreground mb-3"
              />

              <TextInput
                placeholder="Quantité"
                placeholderTextColor={colors.muted}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg p-3 text-foreground mb-3"
              />

              <TextInput
                placeholder="Prix d'achat ($)"
                placeholderTextColor={colors.muted}
                value={buyPrice}
                onChangeText={setBuyPrice}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg p-3 text-foreground mb-3"
              />

              <TextInput
                placeholder="Notes (optionnel)"
                placeholderTextColor={colors.muted}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                className="bg-surface border border-border rounded-lg p-3 text-foreground mb-4"
              />

              <TouchableOpacity
                onPress={handleAddPosition}
                className="bg-primary py-3 rounded-lg items-center mb-3"
              >
                <Text className="text-background font-semibold">Ajouter</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowAddModal(false)}
                className="bg-surface border border-border py-3 rounded-lg items-center"
              >
                <Text className="text-foreground font-semibold">Annuler</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
