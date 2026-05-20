/**
 * Écran Alertes
 * Affiche et gère les alertes de prix
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PriceAlert {
  id: string;
  symbol: string;
  name: string;
  targetPrice: number;
  type: 'above' | 'below';
  enabled: boolean;
  createdAt: number;
  triggered?: boolean;
}

export default function AlertsScreen() {
  const colors = useColors();
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [alertType, setAlertType] = useState<'above' | 'below'>('above');

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await AsyncStorage.getItem('price_alerts_v2');
      if (data) {
        setAlerts(JSON.parse(data));
      }
    } catch (error) {
      console.error('Erreur chargement alertes:', error);
    }
  };

  const saveAlerts = async (updatedAlerts: PriceAlert[]) => {
    try {
      await AsyncStorage.setItem('price_alerts_v2', JSON.stringify(updatedAlerts));
      setAlerts(updatedAlerts);
    } catch (error) {
      console.error('Erreur sauvegarde alertes:', error);
    }
  };

  const handleAddAlert = async () => {
    if (!symbol || !name || !targetPrice) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    const newAlert: PriceAlert = {
      id: `alert_${Date.now()}`,
      symbol: symbol.toUpperCase(),
      name,
      targetPrice: parseFloat(targetPrice),
      type: alertType,
      enabled: true,
      createdAt: Date.now(),
    };

    const updated = [...alerts, newAlert];
    await saveAlerts(updated);
    setSymbol('');
    setName('');
    setTargetPrice('');
    setAlertType('above');
    setShowAddModal(false);
    Alert.alert('✅ Alerte créée', `Alerte ${alertType === 'above' ? 'au-dessus' : 'en-dessous'} de $${targetPrice} pour ${symbol.toUpperCase()}`);
  };

  const toggleAlert = async (id: string) => {
    const updated = alerts.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a);
    await saveAlerts(updated);
  };

  const deleteAlert = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer cette alerte ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          const updated = alerts.filter(a => a.id !== id);
          await saveAlerts(updated);
        },
      },
    ]);
  };

  const activeAlerts = alerts.filter(a => a.enabled && !a.triggered);
  const triggeredAlerts = alerts.filter(a => a.triggered);

  return (
    <ScreenContainer className="flex-1">
      <View className="mb-6">
        <Text className="text-3xl font-bold text-foreground mb-2">Alertes de Prix</Text>
        <Text className="text-sm text-muted">
          {activeAlerts.length} alerte{activeAlerts.length !== 1 ? 's' : ''} active{activeAlerts.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Statistiques rapides */}
      <View className="flex-row gap-3 mb-6">
        <View className="flex-1 bg-surface rounded-lg p-3 items-center">
          <Text className="text-2xl font-bold text-primary">{activeAlerts.length}</Text>
          <Text className="text-xs text-muted">Actives</Text>
        </View>
        <View className="flex-1 bg-surface rounded-lg p-3 items-center">
          <Text className="text-2xl font-bold text-success">{alerts.filter(a => a.type === 'above').length}</Text>
          <Text className="text-xs text-muted">Hausse</Text>
        </View>
        <View className="flex-1 bg-surface rounded-lg p-3 items-center">
          <Text className="text-2xl font-bold text-error">{alerts.filter(a => a.type === 'below').length}</Text>
          <Text className="text-xs text-muted">Baisse</Text>
        </View>
      </View>

      {alerts.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-5xl mb-4">🔔</Text>
          <Text className="text-lg font-semibold text-foreground mb-2">Aucune alerte</Text>
          <Text className="text-sm text-muted text-center mb-6">
            Créez des alertes pour être notifié quand un prix franchit un seuil
          </Text>
        </View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onLongPress={() => deleteAlert(item.id)}
              className="bg-surface rounded-lg p-4 mb-3 border border-border"
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <View className="flex-row items-center gap-2 mb-1">
                    <Text className="text-lg font-bold text-foreground">{item.symbol}</Text>
                    <View
                      className={`px-2 py-0.5 rounded-full ${
                        item.type === 'above' ? 'bg-success/20' : 'bg-error/20'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          item.type === 'above' ? 'text-success' : 'text-error'
                        }`}
                      >
                        {item.type === 'above' ? '↑ Au-dessus' : '↓ En-dessous'}
                      </Text>
                    </View>
                    {item.triggered && (
                      <View className="px-2 py-0.5 rounded-full bg-warning/20">
                        <Text className="text-xs font-semibold text-warning">Déclenchée</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-sm text-muted">{item.name}</Text>
                  <Text className="text-xl font-bold text-foreground mt-1">
                    ${item.targetPrice.toLocaleString()}
                  </Text>
                </View>
                <Switch
                  value={item.enabled}
                  onValueChange={() => toggleAlert(item.id)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={colors.background}
                />
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Bouton Ajouter */}
      <TouchableOpacity
        onPress={() => setShowAddModal(true)}
        className="bg-primary py-3 rounded-lg items-center mt-4"
      >
        <Text className="text-background font-semibold">+ Créer une Alerte</Text>
      </TouchableOpacity>

      {/* Modal Ajouter Alerte */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-background rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-foreground">Nouvelle Alerte</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text className="text-2xl text-muted">✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Symbole (ex: BTC)"
              placeholderTextColor={colors.muted}
              value={symbol}
              onChangeText={setSymbol}
              autoCapitalize="characters"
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
              placeholder="Prix cible ($)"
              placeholderTextColor={colors.muted}
              value={targetPrice}
              onChangeText={setTargetPrice}
              keyboardType="decimal-pad"
              className="bg-surface border border-border rounded-lg p-3 text-foreground mb-4"
            />

            {/* Type d'alerte */}
            <Text className="text-sm font-semibold text-foreground mb-2">Type d'alerte</Text>
            <View className="flex-row gap-3 mb-6">
              <TouchableOpacity
                onPress={() => setAlertType('above')}
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 8,
                  alignItems: 'center',
                  backgroundColor: alertType === 'above' ? colors.success : colors.surface,
                  borderWidth: 1,
                  borderColor: alertType === 'above' ? colors.success : colors.border,
                }}
              >
                <Text style={{ color: alertType === 'above' ? '#fff' : colors.foreground, fontWeight: '600' }}>
                  📈 Au-dessus
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setAlertType('below')}
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 8,
                  alignItems: 'center',
                  backgroundColor: alertType === 'below' ? colors.error : colors.surface,
                  borderWidth: 1,
                  borderColor: alertType === 'below' ? colors.error : colors.border,
                }}
              >
                <Text style={{ color: alertType === 'below' ? '#fff' : colors.foreground, fontWeight: '600' }}>
                  📉 En-dessous
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleAddAlert}
              className="bg-primary py-3 rounded-lg items-center mb-3"
            >
              <Text className="text-background font-semibold">Créer l'Alerte</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowAddModal(false)}
              className="bg-surface border border-border py-3 rounded-lg items-center"
            >
              <Text className="text-foreground font-semibold">Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
