/**
 * Settings Screen
 * User preferences, subscription management, and support
 */

import { ScrollView, Text, View, Pressable, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { useSubscription } from '@/lib/subscription-context';
import { getDaysUntilExpiry, isSubscriptionActive } from '@/lib/services/subscription';
import { cn } from '@/lib/utils';

export default function SettingsScreen() {
  const router = useRouter();
  const { tier, subscription, cancelSubscription } = useSubscription();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleCancelSubscription = () => {
    Alert.alert(
      'Annuler l\'abonnement',
      'Êtes-vous sûr de vouloir annuler votre abonnement Premium ? Vous perdrez accès aux fonctionnalités premium.',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui, annuler',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelSubscription();
              Alert.alert('Succès', 'Votre abonnement a été annulé');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible d\'annuler votre abonnement');
            }
          },
        },
      ]
    );
  };

  const daysUntilExpiry = subscription ? getDaysUntilExpiry(subscription) : null;
  const isActive = subscription ? isSubscriptionActive(subscription) : false;

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View className="mb-6">
          <Pressable onPress={() => router.back()} className="mb-4">
            <Text className="text-primary text-lg">← Retour</Text>
          </Pressable>
          
          <Text className="text-3xl font-bold text-foreground mb-2">
            Paramètres
          </Text>
          <Text className="text-sm text-muted">
            Gérez votre compte et vos préférences
          </Text>
        </View>

        {/* Subscription Section */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Abonnement
          </Text>

          <View className="bg-surface rounded-lg p-4 border border-border mb-3">
            <View className="flex-row justify-between items-start mb-3">
              <View>
                <Text className="text-sm text-muted mb-1">Plan actuel</Text>
                <Text className="text-2xl font-bold text-foreground capitalize">
                  {tier === 'premium' ? 'Premium' : 'Gratuit'}
                </Text>
              </View>
              <View className={cn(
                'px-3 py-1 rounded-full',
                tier === 'premium' ? 'bg-success/20' : 'bg-muted/20'
              )}>
                <Text className={cn(
                  'text-xs font-semibold',
                  tier === 'premium' ? 'text-success' : 'text-muted'
                )}>
                  {isActive ? 'Actif' : 'Inactif'}
                </Text>
              </View>
            </View>

            {tier === 'premium' && daysUntilExpiry !== null && (
              <Text className="text-sm text-muted mb-3">
                Expire dans {daysUntilExpiry} jours
              </Text>
            )}

            <View className="flex-row gap-2">
              {tier === 'free' && (
                <Pressable
                  onPress={() => router.push('/pricing')}
                  className="flex-1 bg-primary py-2 rounded-lg"
                >
                  <Text className="text-center text-background font-semibold text-sm">
                    Mettre à niveau
                  </Text>
                </Pressable>
              )}

              {tier === 'premium' && (
                <Pressable
                  onPress={handleCancelSubscription}
                  className="flex-1 bg-error py-2 rounded-lg"
                >
                  <Text className="text-center text-background font-semibold text-sm">
                    Annuler
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => router.push('/pricing')}
                className="flex-1 bg-border py-2 rounded-lg"
              >
                <Text className="text-center text-foreground font-semibold text-sm">
                  Voir les plans
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Subscription Details */}
          <View className="bg-surface rounded-lg p-4 border border-border">
            <SettingItem label="Alertes" value={tier === 'premium' ? 'Illimitées' : '3 max'} />
            <SettingItem label="Historique" value={tier === 'premium' ? '1 an' : '7 jours'} />
            <SettingItem label="Indicateurs avancés" value={tier === 'premium' ? '✓' : '✗'} />
            <SettingItem label="Signaux de trading" value={tier === 'premium' ? '✓' : '✗'} />
          </View>
        </View>

        {/* Notifications Section */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Notifications
          </Text>

          <View className="bg-surface rounded-lg p-4 border border-border">
            <View className="flex-row justify-between items-center mb-4 pb-4 border-b border-border">
              <Text className="text-foreground">Alertes de prix</Text>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
              />
            </View>

            <View className="flex-row justify-between items-center">
              <Text className="text-foreground">Mises à jour du marché</Text>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
              />
            </View>
          </View>
        </View>

        {/* Appearance Section */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Apparence
          </Text>

          <View className="bg-surface rounded-lg p-4 border border-border">
            <View className="flex-row justify-between items-center">
              <Text className="text-foreground">Mode sombre</Text>
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
              />
            </View>
          </View>
        </View>

        {/* Support Section */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Support
          </Text>

          <Pressable className="bg-surface rounded-lg p-4 border border-border mb-3">
            <Text className="text-foreground font-semibold">📧 Contacter le support</Text>
            <Text className="text-sm text-muted mt-1">support@cryptopulse.app</Text>
          </Pressable>

          <Pressable className="bg-surface rounded-lg p-4 border border-border mb-3">
            <Text className="text-foreground font-semibold">📖 Aide et FAQ</Text>
            <Text className="text-sm text-muted mt-1">Consultez notre documentation</Text>
          </Pressable>

          <Pressable className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-foreground font-semibold">📱 À propos</Text>
            <Text className="text-sm text-muted mt-1">Version 2.0.0 • Build 1</Text>
          </Pressable>
        </View>

        {/* Danger Zone */}
        <View className="mb-8">
          <Text className="text-lg font-semibold text-error mb-3">
            Zone dangereuse
          </Text>

          <Pressable className="bg-error/10 rounded-lg p-4 border border-error">
            <Text className="text-error font-semibold">Supprimer mon compte</Text>
            <Text className="text-sm text-error/70 mt-1">
              Cette action est irréversible et supprimera toutes vos données
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * Setting Item Component
 */
function SettingItem({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between items-center py-3 border-b border-border last:border-b-0">
      <Text className="text-foreground">{label}</Text>
      <Text className="text-sm text-muted">{value}</Text>
    </View>
  );
}
