/**
 * Composant Modal pour Créer une Alerte de Prix
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Switch,
} from 'react-native';

interface PriceAlertModalProps {
  visible: boolean;
  symbol: string;
  name: string;
  currentPrice: number;
  onClose: () => void;
  onCreateAlert: (targetPrice: number, alertType: 'above' | 'below') => Promise<void>;
}

export function PriceAlertModal({
  visible,
  symbol,
  name,
  currentPrice,
  onClose,
  onCreateAlert,
}: PriceAlertModalProps) {
  const [targetPrice, setTargetPrice] = useState(currentPrice.toString());
  const [alertType, setAlertType] = useState<'above' | 'below'>('above');
  const [loading, setLoading] = useState(false);

  const handleCreateAlert = async () => {
    try {
      setLoading(true);
      const price = parseFloat(targetPrice);
      if (isNaN(price) || price <= 0) {
        alert('Veuillez entrer un prix valide');
        return;
      }
      await onCreateAlert(price, alertType);
      setTargetPrice(currentPrice.toString());
      setAlertType('above');
      onClose();
    } catch (error) {
      console.error('Erreur lors de la création de l\'alerte:', error);
      alert('Erreur lors de la création de l\'alerte');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-background rounded-t-3xl p-6 gap-4">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-foreground">
              Alerte de Prix
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-2xl text-muted">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Coin Info */}
          <View className="bg-surface rounded-lg p-4 gap-2">
            <Text className="text-sm text-muted">Coin</Text>
            <Text className="text-lg font-bold text-foreground">
              {symbol} - {name}
            </Text>
            <Text className="text-sm text-muted">
              Prix actuel: ${currentPrice.toFixed(2)}
            </Text>
          </View>

          {/* Alert Type Toggle */}
          <View className="gap-2">
            <Text className="text-sm text-muted font-semibold">TYPE D'ALERTE</Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setAlertType('above')}
                className={`flex-1 py-3 rounded-lg items-center ${
                  alertType === 'above'
                    ? 'bg-success/20 border border-success'
                    : 'bg-surface border border-border'
                }`}
              >
                <Text
                  className={`font-semibold ${
                    alertType === 'above' ? 'text-success' : 'text-foreground'
                  }`}
                >
                  ↑ Au-dessus
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setAlertType('below')}
                className={`flex-1 py-3 rounded-lg items-center ${
                  alertType === 'below'
                    ? 'bg-error/20 border border-error'
                    : 'bg-surface border border-border'
                }`}
              >
                <Text
                  className={`font-semibold ${
                    alertType === 'below' ? 'text-error' : 'text-foreground'
                  }`}
                >
                  ↓ En-dessous
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Target Price Input */}
          <View className="gap-2">
            <Text className="text-sm text-muted font-semibold">PRIX CIBLE</Text>
            <View className="flex-row items-center gap-2 px-3 py-2 bg-surface rounded-lg border border-border">
              <Text className="text-lg text-primary">$</Text>
              <TextInput
                placeholder="0.00"
                placeholderTextColor="#9CA3AF"
                value={targetPrice}
                onChangeText={setTargetPrice}
                keyboardType="decimal-pad"
                className="flex-1 text-foreground"
              />
            </View>
          </View>

          {/* Description */}
          <View className="bg-primary/10 rounded-lg p-3 gap-1">
            <Text className="text-xs text-primary font-semibold">INFO</Text>
            <Text className="text-xs text-primary">
              Vous recevrez une notification quand {symbol} atteindra{' '}
              {alertType === 'above' ? 'au-dessus' : 'en-dessous'} de ${targetPrice || '0.00'}
            </Text>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2 mt-2">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 py-3 rounded-lg bg-surface border border-border items-center"
            >
              <Text className="font-semibold text-foreground">Annuler</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCreateAlert}
              disabled={loading}
              className="flex-1 py-3 rounded-lg bg-primary items-center"
            >
              <Text className="font-semibold text-background">
                {loading ? 'Création...' : 'Créer'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
