/**
 * Admin Dashboard
 * Manage campaigns, revenue, and user statistics
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'expo-router';

interface DashboardStats {
  totalUsers: number;
  totalRevenue: number;
  activeSubscriptions: number;
  affiliateConversions: number;
  monthlyRecurringRevenue: number;
  averageUserValue: number;
}

interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'ended';
  startDate: number;
  endDate?: number;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'campaigns' | 'revenue'>('overview');

  useEffect(() => {
    // Redirect if not signed in
    if (!isSignedIn) {
      router.replace('/login');
      return;
    }

    // TODO: Fetch admin data from backend
    loadDashboardData();
  }, [isSignedIn]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Mock data for now
      setStats({
        totalUsers: 1250,
        totalRevenue: 4850,
        activeSubscriptions: 145,
        affiliateConversions: 320,
        monthlyRecurringRevenue: 2100,
        averageUserValue: 3.88,
      });

      setCampaigns([
        {
          id: '1',
          name: 'Summer Campaign',
          status: 'active',
          startDate: Date.now() - 30 * 24 * 60 * 60 * 1000,
          budget: 1000,
          spent: 750,
          impressions: 45000,
          clicks: 1200,
          conversions: 85,
        },
        {
          id: '2',
          name: 'Social Media Blitz',
          status: 'active',
          startDate: Date.now() - 14 * 24 * 60 * 60 * 1000,
          budget: 500,
          spent: 320,
          impressions: 28000,
          clicks: 890,
          conversions: 62,
        },
        {
          id: '3',
          name: 'Influencer Partnership',
          status: 'ended',
          startDate: Date.now() - 60 * 24 * 60 * 60 * 1000,
          endDate: Date.now() - 30 * 24 * 60 * 60 * 1000,
          budget: 2000,
          spent: 2000,
          impressions: 120000,
          clicks: 3500,
          conversions: 173,
        },
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCTR = (clicks: number, impressions: number) => {
    return impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0';
  };

  const calculateConversionRate = (conversions: number, clicks: number) => {
    return clicks > 0 ? ((conversions / clicks) * 100).toFixed(2) : '0';
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-muted">Chargement du dashboard...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">Dashboard Admin</Text>
          <Text className="text-muted">{user?.name}</Text>
        </View>

        {/* Tab Navigation */}
        <View className="flex-row gap-2 mb-6 bg-surface rounded-lg p-1">
          {(['overview', 'campaigns', 'revenue'] as const).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setSelectedTab(tab)}
              className={`flex-1 py-2 px-3 rounded ${
                selectedTab === tab ? 'bg-primary' : 'bg-background'
              }`}
            >
              <Text
                className={`text-sm font-semibold text-center ${
                  selectedTab === tab ? 'text-background' : 'text-muted'
                }`}
              >
                {tab === 'overview'
                  ? 'Vue d\'ensemble'
                  : tab === 'campaigns'
                    ? 'Campagnes'
                    : 'Revenus'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Overview Tab */}
        {selectedTab === 'overview' && stats && (
          <View className="gap-3 mb-6">
            {/* Key Metrics */}
            <View className="grid grid-cols-2 gap-3">
              <View className="bg-surface rounded-lg p-4">
                <Text className="text-muted text-xs mb-1">Utilisateurs Totaux</Text>
                <Text className="text-foreground text-2xl font-bold">{stats.totalUsers}</Text>
              </View>

              <View className="bg-surface rounded-lg p-4">
                <Text className="text-muted text-xs mb-1">Abonnements Actifs</Text>
                <Text className="text-foreground text-2xl font-bold">{stats.activeSubscriptions}</Text>
              </View>

              <View className="bg-surface rounded-lg p-4">
                <Text className="text-muted text-xs mb-1">Revenu Total</Text>
                <Text className="text-success text-2xl font-bold">${stats.totalRevenue}</Text>
              </View>

              <View className="bg-surface rounded-lg p-4">
                <Text className="text-muted text-xs mb-1">MRR</Text>
                <Text className="text-success text-2xl font-bold">${stats.monthlyRecurringRevenue}</Text>
              </View>

              <View className="bg-surface rounded-lg p-4">
                <Text className="text-muted text-xs mb-1">Conversions Affiliation</Text>
                <Text className="text-foreground text-2xl font-bold">
                  {stats.affiliateConversions}
                </Text>
              </View>

              <View className="bg-surface rounded-lg p-4">
                <Text className="text-muted text-xs mb-1">Valeur Moyenne</Text>
                <Text className="text-foreground text-2xl font-bold">
                  ${stats.averageUserValue.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Campaigns Tab */}
        {selectedTab === 'campaigns' && (
          <View className="gap-3 mb-6">
            <Pressable className="bg-primary rounded-lg py-2 px-4 items-center mb-3">
              <Text className="text-background font-semibold">+ Nouvelle Campagne</Text>
            </Pressable>

            {campaigns.map((campaign) => (
              <View key={campaign.id} className="bg-surface rounded-lg p-4 border border-border">
                <View className="flex-row justify-between items-start mb-3">
                  <View className="flex-1">
                    <Text className="text-foreground font-semibold">{campaign.name}</Text>
                    <Text className="text-muted text-xs">
                      {new Date(campaign.startDate).toLocaleDateString('fr-FR')}
                    </Text>
                  </View>
                  <View
                    className={`px-2 py-1 rounded ${
                      campaign.status === 'active'
                        ? 'bg-success/20'
                        : campaign.status === 'paused'
                          ? 'bg-warning/20'
                          : 'bg-border'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        campaign.status === 'active'
                          ? 'text-success'
                          : campaign.status === 'paused'
                            ? 'text-warning'
                            : 'text-muted'
                      }`}
                    >
                      {campaign.status === 'active'
                        ? 'Actif'
                        : campaign.status === 'paused'
                          ? 'En pause'
                          : 'Terminé'}
                    </Text>
                  </View>
                </View>

                <View className="gap-2">
                  <View className="flex-row justify-between">
                    <Text className="text-muted text-sm">Budget</Text>
                    <Text className="text-foreground font-semibold">
                      ${campaign.spent} / ${campaign.budget}
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-muted text-sm">CTR</Text>
                    <Text className="text-foreground font-semibold">
                      {calculateCTR(campaign.clicks, campaign.impressions)}%
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-muted text-sm">Taux de Conversion</Text>
                    <Text className="text-foreground font-semibold">
                      {calculateConversionRate(campaign.conversions, campaign.clicks)}%
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-muted text-sm">Conversions</Text>
                    <Text className="text-foreground font-semibold">{campaign.conversions}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Revenue Tab */}
        {selectedTab === 'revenue' && stats && (
          <View className="gap-3 mb-6">
            <View className="bg-surface rounded-lg p-4 border border-border">
              <Text className="text-foreground font-semibold mb-4">Revenu par Source</Text>

              <View className="gap-3">
                <View className="flex-row justify-between items-center">
                  <Text className="text-muted">Abonnements Premium</Text>
                  <Text className="text-success font-semibold">
                    ${(stats.monthlyRecurringRevenue * 0.7).toFixed(2)}/mois
                  </Text>
                </View>

                <View className="flex-row justify-between items-center">
                  <Text className="text-muted">Affiliations Binance</Text>
                  <Text className="text-success font-semibold">
                    ${(stats.monthlyRecurringRevenue * 0.2).toFixed(2)}/mois
                  </Text>
                </View>

                <View className="flex-row justify-between items-center">
                  <Text className="text-muted">Affiliations Kraken</Text>
                  <Text className="text-success font-semibold">
                    ${(stats.monthlyRecurringRevenue * 0.1).toFixed(2)}/mois
                  </Text>
                </View>
              </View>
            </View>

            <View className="bg-surface rounded-lg p-4 border border-border">
              <Text className="text-foreground font-semibold mb-4">Projections</Text>

              <View className="gap-2">
                <View className="flex-row justify-between">
                  <Text className="text-muted">Revenu Annuel Estimé</Text>
                  <Text className="text-success font-semibold">
                    ${(stats.monthlyRecurringRevenue * 12).toFixed(0)}
                  </Text>
                </View>

                <View className="flex-row justify-between">
                  <Text className="text-muted">Croissance Mensuelle</Text>
                  <Text className="text-success font-semibold">+15%</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
