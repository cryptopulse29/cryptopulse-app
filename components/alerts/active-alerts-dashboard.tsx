/**
 * Active Alerts Dashboard Component
 * Shows active alerts and notification history
 */

import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, FlatList } from 'react-native';
import { getActiveAlerts, getNotificationHistory, deleteAlert, toggleAlert, type Alert, type NotificationHistory } from '@/lib/services/alerts-manager';
import { cn } from '@/lib/utils';

export function ActiveAlertsDashboard() {
  const [activeAlerts, setActiveAlerts] = useState<Alert[]>([]);
  const [notificationHistory, setNotificationHistory] = useState<NotificationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'alerts' | 'history'>('alerts');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const alerts = await getActiveAlerts();
      const history = await getNotificationHistory();
      setActiveAlerts(alerts);
      setNotificationHistory(history.slice(0, 20)); // Show last 20
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAlert = async (alertId: string) => {
    try {
      await toggleAlert(alertId);
      await loadData();
    } catch (error) {
      console.error('Error toggling alert:', error);
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    try {
      await deleteAlert(alertId);
      await loadData();
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const getAlertTypeLabel = (type: string) => {
    switch (type) {
      case 'price':
        return '💰 Alerte Prix';
      case 'signal':
        return '📊 Signal Trading';
      case 'volume':
        return '📈 Alerte Volume';
      default:
        return type;
    }
  };

  const getNotificationTypeIcon = (type: string) => {
    switch (type) {
      case 'price_alert':
        return '💰';
      case 'trading_signal':
        return '📊';
      case 'market_update':
        return '📰';
      default:
        return '🔔';
    }
  };

  return (
    <View className="flex-1">
      {/* Tab Navigation */}
      <View className="flex-row border-b border-border bg-surface">
        <Pressable
          onPress={() => setSelectedTab('alerts')}
          className={cn(
            'flex-1 py-3 px-4 items-center',
            selectedTab === 'alerts' && 'border-b-2 border-primary'
          )}
        >
          <Text
            className={cn(
              'font-semibold',
              selectedTab === 'alerts' ? 'text-primary' : 'text-muted'
            )}
          >
            Alertes Actives ({activeAlerts.length})
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setSelectedTab('history')}
          className={cn(
            'flex-1 py-3 px-4 items-center',
            selectedTab === 'history' && 'border-b-2 border-primary'
          )}
        >
          <Text
            className={cn(
              'font-semibold',
              selectedTab === 'history' ? 'text-primary' : 'text-muted'
            )}
          >
            Historique
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Chargement...</Text>
        </View>
      ) : selectedTab === 'alerts' ? (
        <ScrollView className="flex-1">
          {activeAlerts.length === 0 ? (
            <View className="flex-1 items-center justify-center p-6">
              <Text className="text-muted text-center">Aucune alerte active</Text>
              <Text className="text-muted text-xs text-center mt-2">
                Créez une alerte pour recevoir des notifications
              </Text>
            </View>
          ) : (
            <View className="p-4 gap-3">
              {activeAlerts.map((alert) => (
                <View key={alert.id} className="bg-surface border border-border rounded-lg p-4">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-1">
                      <Text className="text-foreground font-semibold text-lg">
                        {alert.coinSymbol}
                      </Text>
                      <Text className="text-muted text-sm">{getAlertTypeLabel(alert.type)}</Text>
                    </View>
                    <Pressable
                      onPress={() => handleDeleteAlert(alert.id)}
                      className="p-2"
                    >
                      <Text className="text-error">✕</Text>
                    </Pressable>
                  </View>

                  {/* Alert Details */}
                  <View className="bg-background rounded p-3 mb-3">
                    {alert.type === 'price' && alert.targetValue && (
                      <Text className="text-muted text-sm">
                        Alerte si le prix est {alert.direction === 'above' ? 'au-dessus' : 'en-dessous'} de ${alert.targetValue.toFixed(2)}
                      </Text>
                    )}
                    {alert.type === 'signal' && alert.signal && (
                      <Text className="text-muted text-sm">
                        Signal de trading: {alert.signal.toUpperCase()}
                      </Text>
                    )}
                  </View>

                  {/* Created Date */}
                  <Text className="text-muted text-xs">
                    Créée le {new Date(alert.createdAt).toLocaleDateString('fr-FR')}
                  </Text>

                  {/* Toggle Button */}
                  <Pressable
                    onPress={() => handleToggleAlert(alert.id)}
                    className="mt-3 bg-primary rounded py-2 items-center"
                  >
                    <Text className="text-background font-semibold">
                      {alert.isActive ? 'Désactiver' : 'Activer'}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        <FlatList
          data={notificationHistory}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="bg-surface border-b border-border p-4 flex-row gap-3">
              <Text className="text-2xl">{getNotificationTypeIcon(item.type)}</Text>
              <View className="flex-1">
                <View className="flex-row justify-between items-start mb-1">
                  <Text className="text-foreground font-semibold flex-1">{item.title}</Text>
                  {!item.read && (
                    <View className="w-2 h-2 bg-primary rounded-full" />
                  )}
                </View>
                <Text className="text-muted text-sm mb-1">{item.body}</Text>
                <Text className="text-muted text-xs">
                  {new Date(item.triggeredAt).toLocaleTimeString('fr-FR')}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center p-6">
              <Text className="text-muted text-center">Aucune notification</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
