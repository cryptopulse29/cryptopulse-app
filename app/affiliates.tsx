/**
 * Affiliates Screen
 * Displays affiliate links and earnings
 */

import { ScrollView, Text, View, Pressable, Linking, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { AFFILIATE_LINKS, getAffiliateStats, getPartnerStats } from '@/lib/services/affiliates';
import { cn } from '@/lib/utils';

export default function AffiliatesScreen() {
  const router = useRouter();
  const [conversions, setConversions] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalClicks: 0,
    totalConversions: 0,
    totalEarnings: 0,
    conversionRate: 0,
  });

  useEffect(() => {
    // Load affiliate data from storage
    loadAffiliateData();
  }, []);

  const loadAffiliateData = async () => {
    // In production, this would fetch from a backend API
    // For now, we'll use mock data
    const mockConversions = [
      {
        linkId: 'binance_signup',
        userId: 'user123',
        clickedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        convertedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        amount: 1000,
        status: 'converted' as const,
      },
      {
        linkId: 'kraken_signup',
        userId: 'user123',
        clickedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        status: 'clicked' as const,
      },
    ];

    setConversions(mockConversions);
    setStats(getAffiliateStats(mockConversions));
  };

  const handleOpenLink = async (linkId: string) => {
    const link = AFFILIATE_LINKS[linkId];
    if (link) {
      try {
        await Linking.openURL(link.url);
      } catch (error) {
        Alert.alert('Erreur', 'Impossible d\'ouvrir le lien');
      }
    }
  };

  const handleCopyLink = (linkId: string) => {
    const link = AFFILIATE_LINKS[linkId];
    if (link) {
      // In production, this would use react-native-clipboard
      Alert.alert('Lien copié', link.url);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View className="mb-6">
          <Pressable onPress={() => router.back()} className="mb-4">
            <Text className="text-primary text-lg">← Retour</Text>
          </Pressable>
          
          <Text className="text-3xl font-bold text-foreground mb-2">
            Partenaires
          </Text>
          <Text className="text-sm text-muted">
            Gagnez des commissions avec nos partenaires
          </Text>
        </View>

        {/* Stats Overview */}
        <View className="grid grid-cols-2 gap-4 mb-6">
          <StatCard
            label="Clics"
            value={stats.totalClicks.toString()}
            icon="👆"
          />
          <StatCard
            label="Conversions"
            value={stats.totalConversions.toString()}
            icon="✓"
          />
          <StatCard
            label="Taux de conversion"
            value={`${stats.conversionRate.toFixed(1)}%`}
            icon="📊"
          />
          <StatCard
            label="Revenus estimés"
            value={`$${stats.totalEarnings.toFixed(2)}`}
            icon="💰"
          />
        </View>

        {/* Affiliate Links */}
        <Text className="text-lg font-semibold text-foreground mb-3">
          Liens d'Affiliation
        </Text>

        {Object.values(AFFILIATE_LINKS).map((link) => {
          const partnerStats = getPartnerStats(conversions, link.partner);
          
          return (
            <View
              key={link.id}
              className="bg-surface rounded-lg p-4 mb-4 border border-border"
            >
              {/* Partner Header */}
              <View className="flex-row justify-between items-start mb-3">
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-foreground capitalize">
                    {link.partner}
                  </Text>
                  <Text className="text-sm text-muted mt-1">
                    {link.description}
                  </Text>
                </View>
                <View className="bg-primary/20 px-2 py-1 rounded">
                  <Text className="text-primary text-xs font-semibold">
                    {link.commissionRate}% commission
                  </Text>
                </View>
              </View>

              {/* Stats */}
              <View className="flex-row gap-3 mb-4 pb-4 border-b border-border">
                <View className="flex-1">
                  <Text className="text-xs text-muted">Clics</Text>
                  <Text className="text-lg font-bold text-foreground">
                    {partnerStats.clicks}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-muted">Conversions</Text>
                  <Text className="text-lg font-bold text-success">
                    {partnerStats.conversions}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-muted">Revenus</Text>
                  <Text className="text-lg font-bold text-primary">
                    ${partnerStats.earnings.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => handleOpenLink(link.id)}
                  className="flex-1 bg-primary py-2 rounded-lg"
                >
                  <Text className="text-center text-background font-semibold text-sm">
                    Ouvrir le lien
                  </Text>
                </Pressable>
                
                <Pressable
                  onPress={() => handleCopyLink(link.id)}
                  className="flex-1 bg-border py-2 rounded-lg"
                >
                  <Text className="text-center text-foreground font-semibold text-sm">
                    Copier
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}

        {/* Info Section */}
        <View className="bg-primary/10 rounded-lg p-4 border border-primary mt-6 mb-8">
          <Text className="text-sm font-semibold text-primary mb-2">
            💡 Comment ça marche ?
          </Text>
          <View className="gap-2">
            <InfoItem
              number="1"
              text="Partagez vos liens d'affiliation avec vos amis"
            />
            <InfoItem
              number="2"
              text="Vos amis s'inscrivent et font des trades"
            />
            <InfoItem
              number="3"
              text="Vous gagnez une commission sur leurs frais"
            />
            <InfoItem
              number="4"
              text="Retirez vos revenus directement"
            />
          </View>
        </View>

        {/* Payout Info */}
        <View className="bg-surface rounded-lg p-4 border border-border">
          <Text className="text-sm font-semibold text-foreground mb-2">
            💳 Paiements
          </Text>
          <Text className="text-xs text-muted">
            Les revenus d'affiliation sont versés mensuellement via virement bancaire ou crypto. Minimum $10 pour le retrait.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * Stat Card Component
 */
function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View className="bg-surface rounded-lg p-4 border border-border">
      <Text className="text-2xl mb-2">{icon}</Text>
      <Text className="text-xs text-muted mb-1">{label}</Text>
      <Text className="text-xl font-bold text-foreground">{value}</Text>
    </View>
  );
}

/**
 * Info Item Component
 */
function InfoItem({ number, text }: { number: string; text: string }) {
  return (
    <View className="flex-row items-start gap-2">
      <View className="bg-primary w-6 h-6 rounded-full items-center justify-center">
        <Text className="text-background text-xs font-bold">{number}</Text>
      </View>
      <Text className="text-sm text-foreground flex-1 mt-0.5">{text}</Text>
    </View>
  );
}
