/**
 * Écran Paramètres
 * Configuration de l'application
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [updateInterval, setUpdateInterval] = useState('5');
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem('app_settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        setDarkMode(parsed.darkMode ?? true);
        setNotificationsEnabled(parsed.notificationsEnabled ?? true);
        setApiKey(parsed.apiKey ?? '');
        setUpdateInterval(parsed.updateInterval ?? '5');
        setCurrency(parsed.currency ?? 'USD');
      }
    } catch (error) {
      console.error('Erreur chargement paramètres:', error);
    }
  };

  const saveSettings = async (updates: Record<string, unknown>) => {
    try {
      const current = await AsyncStorage.getItem('app_settings');
      const parsed = current ? JSON.parse(current) : {};
      const updated = { ...parsed, ...updates };
      await AsyncStorage.setItem('app_settings', JSON.stringify(updated));
    } catch (error) {
      console.error('Erreur sauvegarde paramètres:', error);
    }
  };

  const handleSaveApiKey = async () => {
    await saveSettings({ apiKey });
    Alert.alert('✅ Clé API sauvegardée', 'La clé API CoinMarketCap a été sauvegardée. Redémarrez l\'application pour activer les données réelles.');
    setShowApiKey(false);
  };

  const handleClearData = () => {
    Alert.alert(
      'Effacer les données',
      'Êtes-vous sûr de vouloir effacer toutes les données (favoris, alertes, portefeuille) ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('✅ Données effacées', 'Toutes les données ont été supprimées.');
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer className="flex-1">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">Paramètres</Text>
          <Text className="text-sm text-muted">Configuration de CryptoPulse</Text>
        </View>

        {/* Section Apparence */}
        <View className="mb-6">
          <Text className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Apparence</Text>
          <View className="bg-surface rounded-xl overflow-hidden border border-border">
            <View className="flex-row items-center justify-between p-4">
              <View>
                <Text className="text-base font-semibold text-foreground">Mode Sombre</Text>
                <Text className="text-xs text-muted">Fond noir par défaut</Text>
              </View>
              <Switch
                value={darkMode}
                onValueChange={async (val) => {
                  setDarkMode(val);
                  await saveSettings({ darkMode: val });
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.background}
              />
            </View>
          </View>
        </View>

        {/* Section Notifications */}
        <View className="mb-6">
          <Text className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Notifications</Text>
          <View className="bg-surface rounded-xl overflow-hidden border border-border">
            <View className="flex-row items-center justify-between p-4">
              <View>
                <Text className="text-base font-semibold text-foreground">Alertes de Prix</Text>
                <Text className="text-xs text-muted">Notifications quand un seuil est atteint</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={async (val) => {
                  setNotificationsEnabled(val);
                  await saveSettings({ notificationsEnabled: val });
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.background}
              />
            </View>
          </View>
        </View>

        {/* Section Données */}
        <View className="mb-6">
          <Text className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Données du Marché</Text>
          <View className="bg-surface rounded-xl overflow-hidden border border-border">

            {/* Clé API CoinMarketCap */}
            <View className="p-4 border-b border-border">
              <Text className="text-base font-semibold text-foreground mb-1">Clé API CoinMarketCap</Text>
              <Text className="text-xs text-muted mb-3">
                Ajoutez votre clé API pour accéder aux données réelles du marché
              </Text>
              {showApiKey ? (
                <View className="gap-2">
                  <TextInput
                    placeholder="Collez votre clé API ici"
                    placeholderTextColor={colors.muted}
                    value={apiKey}
                    onChangeText={setApiKey}
                    secureTextEntry={false}
                    autoCapitalize="none"
                    className="bg-background border border-border rounded-lg p-3 text-foreground text-sm"
                  />
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={handleSaveApiKey}
                      className="flex-1 bg-primary py-2 rounded-lg items-center"
                    >
                      <Text className="text-background font-semibold text-sm">Sauvegarder</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setShowApiKey(false)}
                      className="flex-1 bg-surface border border-border py-2 rounded-lg items-center"
                    >
                      <Text className="text-foreground font-semibold text-sm">Annuler</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => setShowApiKey(true)}
                  className="bg-primary/10 border border-primary/30 py-2 px-4 rounded-lg items-center"
                >
                  <Text className="text-primary font-semibold text-sm">
                    {apiKey ? '✅ Clé configurée - Modifier' : '+ Ajouter la clé API'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Obtenir une clé API */}
            <TouchableOpacity
              onPress={() => Linking.openURL('https://coinmarketcap.com/api/')}
              className="p-4 flex-row items-center justify-between border-b border-border"
            >
              <View>
                <Text className="text-base font-semibold text-foreground">Obtenir une Clé API</Text>
                <Text className="text-xs text-muted">Gratuit sur coinmarketcap.com</Text>
              </View>
              <Text className="text-muted">→</Text>
            </TouchableOpacity>

            {/* Devise */}
            <View className="p-4 flex-row items-center justify-between">
              <View>
                <Text className="text-base font-semibold text-foreground">Devise</Text>
                <Text className="text-xs text-muted">Affichage des prix</Text>
              </View>
              <View className="flex-row gap-2">
                {['USD', 'EUR', 'BTC'].map(c => (
                  <TouchableOpacity
                    key={c}
                    onPress={async () => {
                      setCurrency(c);
                      await saveSettings({ currency: c });
                    }}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 8,
                      backgroundColor: currency === c ? colors.primary : colors.surface,
                      borderWidth: 1,
                      borderColor: currency === c ? colors.primary : colors.border,
                    }}
                  >
                    <Text style={{ color: currency === c ? '#fff' : colors.foreground, fontSize: 12, fontWeight: '600' }}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Section À Propos */}
        <View className="mb-6">
          <Text className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">À Propos</Text>
          <View className="bg-surface rounded-xl overflow-hidden border border-border">
            <View className="p-4 border-b border-border">
              <Text className="text-base font-semibold text-foreground">CryptoPulse</Text>
              <Text className="text-xs text-muted">Version 1.0.0 - Production Ready</Text>
            </View>
            <View className="p-4 border-b border-border">
              <Text className="text-sm text-muted">
                Analyseur d'altcoins avec indicateurs techniques avancés, prédictions ML, et suivi de portefeuille en temps réel.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => Linking.openURL('https://stripe.com')}
              className="p-4 flex-row items-center justify-between border-b border-border"
            >
              <Text className="text-base font-semibold text-foreground">Paiements Sécurisés</Text>
              <Text className="text-xs text-muted">Powered by Stripe</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Linking.openURL('https://coinmarketcap.com')}
              className="p-4 flex-row items-center justify-between"
            >
              <Text className="text-base font-semibold text-foreground">Données du Marché</Text>
              <Text className="text-xs text-muted">CoinMarketCap</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section Danger */}
        <View className="mb-6">
          <Text className="text-xs font-semibold text-error uppercase tracking-wider mb-3">Zone Danger</Text>
          <View className="bg-surface rounded-xl overflow-hidden border border-error/30">
            <TouchableOpacity
              onPress={handleClearData}
              className="p-4 flex-row items-center justify-between"
            >
              <View>
                <Text className="text-base font-semibold text-error">Effacer Toutes les Données</Text>
                <Text className="text-xs text-muted">Favoris, alertes, portefeuille</Text>
              </View>
              <Text className="text-error">🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
