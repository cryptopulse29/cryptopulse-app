/**
 * Alerts Screen
 * Manage price alerts and view notifications
 */

import { ScrollView, Text, View, Pressable, FlatList, Alert, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { useAlerts } from '@/hooks/use-alerts';
import { useSubscription } from '@/lib/subscription-context';
import { Paywall } from '@/components/paywall';
import { cn } from '@/lib/utils';

export default function AlertsScreen() {
  const router = useRouter();
  const { alerts, notifications, stats, removeAlert, toggleAlertStatus, remainingAlerts } = useAlerts();
  const { tier } = useSubscription();
  const [showPaywall, setShowPaywall] = useState(false);
  const [activeTab, setActiveTab] = useState<'alerts' | 'notifications'>('alerts');

  const handleAddAlert = () => {
    if (remainingAlerts <= 0 && tier === 'free') {
      setShowPaywall(true);
    } else {
      // In production, this would navigate to a form to create a new alert
      Alert.alert('Créer une alerte', 'Fonctionnalité en développement');
    }
  };

  const handleDeleteAlert = (alertId: string) => {
    Alert.alert(
      'Supprimer l\'alerte',
      'Êtes-vous sûr de vouloir supprimer cette alerte ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => removeAlert(alertId),
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-4">
      {/* Header */}
      <View className="mb-4">
        <Pressable onPress={() => router.back()} className="mb-4">
          <Text className="text-primary text-lg">← Retour</Text>
        </Pressable>
        
        <Text className="text-3xl font-bold text-foreground mb-2">
          Alertes
        </Text>
        <Text className="text-sm text-muted">
          Gérez vos alertes de prix et notifications
        </Text>
      </View>

      {/* Stats */}
      <View className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Total" value={stats.total.toString()} />
        <StatCard label="Actives" value={stats.active.toString()} />
        <StatCard label="Restantes" value={remainingAlerts.toString()} />
      </View>

      {/* Tabs */}
      <View className="flex-row bg-surface rounded-lg p-1 mb-4 border border-border">
        <Pressable
          onPress={() => setActiveTab('alerts')}
          className={cn(
            'flex-1 py-2 rounded-md',
            activeTab === 'alerts' ? 'bg-primary' : ''
          )}
        >
          <Text className={cn(
            'text-center font-semibold text-sm',
            activeTab === 'alerts' ? 'text-background' : 'text-foreground'
          )}>
            Alertes ({stats.active})
          </Text>
        </Pressable>
        
        <Pressable
          onPress={() => setActiveTab('notifications')}
          className={cn(
            'flex-1 py-2 rounded-md',
            activeTab === 'notifications' ? 'bg-primary' : ''
          )}
        >
          <Text className={cn(
            'text-center font-semibold text-sm',
            activeTab === 'notifications' ? 'text-background' : 'text-foreground'
          )}>
            Notifications ({notifications.length})
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {activeTab === 'alerts' ? (
          <View>
            {/* Add Alert Button */}
            <Pressable
              onPress={handleAddAlert}
              className="bg-primary rounded-lg p-4 mb-4"
            >
              <Text className="text-center text-background font-semibold">
                + Créer une alerte
              </Text>
            </Pressable>

            {/* Alerts List */}
            {alerts.length === 0 ? (
              <View className="items-center justify-center py-12">
                <Text className="text-4xl mb-3">🔔</Text>
                <Text className="text-lg font-semibold text-foreground mb-1">
                  Aucune alerte
                </Text>
                <Text className="text-sm text-muted text-center">
                  Créez une alerte pour être notifié des changements importants
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {alerts.map((alert) => (
                  <View
                    key={alert.id}
                    className="bg-surface rounded-lg p-4 border border-border"
                  >
                    <View className="flex-row justify-between items-start mb-3">
                      <View className="flex-1">
                        <Text className="text-lg font-semibold text-foreground">
                          {alert.coinSymbol}
                        </Text>
                        <Text className="text-sm text-muted mt-1">
                          {alert.type === 'price_target' && `Cible: $${alert.triggerValue}`}
                          {alert.type === 'score_threshold' && `Score: ${alert.triggerValue}`}
                          {alert.type === 'volume_spike' && `Pic de volume`}
                          {alert.type === 'trend_change' && `Changement de tendance`}
                        </Text>
                      </View>
                      <View className={cn(
                        'px-2 py-1 rounded',
                        alert.isActive ? 'bg-success/20' : 'bg-muted/20'
                      )}>
                        <Text className={cn(
                          'text-xs font-semibold',
                          alert.isActive ? 'text-success' : 'text-muted'
                        )}>
                          {alert.isActive ? 'Actif' : 'Inactif'}
                        </Text>
                      </View>
                    </View>

                    <View className="flex-row gap-2">
                      <Pressable
                        onPress={() => toggleAlertStatus(alert.id)}
                        className="flex-1 bg-border py-2 rounded-lg"
                      >
                        <Text className="text-center text-foreground font-semibold text-sm">
                          {alert.isActive ? 'Désactiver' : 'Activer'}
                        </Text>
                      </Pressable>
                      
                      <Pressable
                        onPress={() => handleDeleteAlert(alert.id)}
                        className="flex-1 bg-error/20 py-2 rounded-lg"
                      >
                        <Text className="text-center text-error font-semibold text-sm">
                          Supprimer
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ) : (
          <View>
            {/* Notifications List */}
            {notifications.length === 0 ? (
              <View className="items-center justify-center py-12">
                <Text className="text-4xl mb-3">📬</Text>
                <Text className="text-lg font-semibold text-foreground mb-1">
                  Aucune notification
                </Text>
                <Text className="text-sm text-muted text-center">
                  Vous recevrez des notifications quand vos alertes seront déclenchées
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {notifications.map((notif) => (
                  <View
                    key={notif.id}
                    className={cn(
                      'rounded-lg p-4 border',
                      notif.read ? 'bg-surface border-border' : 'bg-primary/10 border-primary'
                    )}
                  >
                    <Text className="text-lg font-semibold text-foreground mb-1">
                      {notif.title}
                    </Text>
                    <Text className="text-sm text-muted mb-2">
                      {notif.message}
                    </Text>
                    <Text className="text-xs text-muted">
                      {new Date(notif.timestamp).toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Paywall */}
      <Paywall
        visible={showPaywall}
        feature="Alertes illimitées"
        description="Passez à Premium pour créer plus d'alertes et recevoir des notifications en temps réel."
        onClose={() => setShowPaywall(false)}
      />
    </ScreenContainer>
  );
}

/**
 * Stat Card Component
 */
function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View className="bg-surface rounded-lg p-3 border border-border">
      <Text className="text-xs text-muted mb-1">{label}</Text>
      <Text className="text-2xl font-bold text-foreground">{value}</Text>
    </View>
  );
}
