/**
 * Pricing Screen
 * Displays subscription plans and allows users to upgrade
 */

import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { useSubscription } from '@/lib/subscription-context';
import { SUBSCRIPTION_PLANS, formatSubscriptionPlan } from '@/lib/services/subscription';
import { cn } from '@/lib/utils';

export default function PricingScreen() {
  const router = useRouter();
  const { tier, upgradeSubscription, loading } = useSubscription();
  const [selectedBilling, setSelectedBilling] = useState<'monthly' | 'annual'>('monthly');

  const handleUpgrade = async (planTier: 'premium') => {
    try {
      await upgradeSubscription(planTier);
      Alert.alert(
        'Succès',
        'Vous avez été mis à niveau vers Premium ! 🎉',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de mettre à niveau votre abonnement');
    }
  };

  const premiumPlans = SUBSCRIPTION_PLANS.premium.filter(
    plan => plan.billingPeriod === selectedBilling
  );

  const freePlan = SUBSCRIPTION_PLANS.free[0];
  const freePlanInfo = formatSubscriptionPlan(freePlan);

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View className="mb-6">
          <Pressable onPress={() => router.back()} className="mb-4">
            <Text className="text-primary text-lg">← Retour</Text>
          </Pressable>
          
          <Text className="text-3xl font-bold text-foreground mb-2">
            Plans d'Abonnement
          </Text>
          <Text className="text-sm text-muted">
            Choisissez le plan qui vous convient
          </Text>
        </View>

        {/* Billing Toggle */}
        <View className="flex-row bg-surface rounded-lg p-1 mb-6 border border-border">
          <Pressable
            onPress={() => setSelectedBilling('monthly')}
            className={cn(
              'flex-1 py-2 rounded-md',
              selectedBilling === 'monthly' ? 'bg-primary' : ''
            )}
          >
            <Text className={cn(
              'text-center font-semibold',
              selectedBilling === 'monthly' ? 'text-background' : 'text-foreground'
            )}>
              Mensuel
            </Text>
          </Pressable>
          
          <Pressable
            onPress={() => setSelectedBilling('annual')}
            className={cn(
              'flex-1 py-2 rounded-md',
              selectedBilling === 'annual' ? 'bg-primary' : ''
            )}
          >
            <Text className={cn(
              'text-center font-semibold',
              selectedBilling === 'annual' ? 'text-background' : 'text-foreground'
            )}>
              Annuel
            </Text>
          </Pressable>
        </View>

        {/* Free Plan */}
        <View className={cn(
          'rounded-lg p-6 mb-4 border-2',
          tier === 'free' ? 'bg-primary/10 border-primary' : 'bg-surface border-border'
        )}>
          <View className="flex-row justify-between items-start mb-4">
            <View>
              <Text className="text-2xl font-bold text-foreground">
                {freePlan.name}
              </Text>
              <Text className="text-3xl font-bold text-primary mt-2">
                {freePlanInfo.displayPrice}
              </Text>
            </View>
            {tier === 'free' && (
              <View className="bg-primary px-3 py-1 rounded-full">
                <Text className="text-background text-xs font-semibold">
                  Actuel
                </Text>
              </View>
            )}
          </View>

          {/* Features */}
          <View className="space-y-3">
            <FeatureItem
              feature="3 alertes de prix actives"
              included={true}
            />
            <FeatureItem
              feature="Historique 7 jours"
              included={true}
            />
            <FeatureItem
              feature="Indicateurs avancés"
              included={false}
            />
            <FeatureItem
              feature="Signaux de trading"
              included={false}
            />
            <FeatureItem
              feature="Rapports PDF"
              included={false}
            />
            <FeatureItem
              feature="Support prioritaire"
              included={false}
            />
          </View>
        </View>

        {/* Premium Plans */}
        {premiumPlans.map((plan) => {
          const planInfo = formatSubscriptionPlan(plan);
          
          return (
            <View
              key={`${plan.tier}-${plan.billingPeriod}`}
              className={cn(
                'rounded-lg p-6 mb-4 border-2',
                tier === 'premium' ? 'bg-success/10 border-success' : 'bg-surface border-border'
              )}
            >
              <View className="flex-row justify-between items-start mb-4">
                <View className="flex-1">
                  <Text className="text-2xl font-bold text-foreground">
                    {planInfo.displayName}
                  </Text>
                  <Text className="text-3xl font-bold text-success mt-2">
                    {planInfo.displayPrice}
                  </Text>
                  {plan.billingPeriod === 'annual' && planInfo.savingsPercent && (
                    <View className="bg-success/20 px-2 py-1 rounded mt-2 w-fit">
                      <Text className="text-success text-xs font-semibold">
                        Économisez {planInfo.savingsPercent}%
                      </Text>
                    </View>
                  )}
                </View>
                {tier === 'premium' && (
                  <View className="bg-success px-3 py-1 rounded-full">
                    <Text className="text-background text-xs font-semibold">
                      Actuel
                    </Text>
                  </View>
                )}
              </View>

              {/* Features */}
              <View className="space-y-3 mb-6">
                <FeatureItem
                  feature="Alertes illimitées"
                  included={true}
                />
                <FeatureItem
                  feature="Historique 1 an"
                  included={true}
                />
                <FeatureItem
                  feature="Indicateurs avancés (RSI, MACD, etc.)"
                  included={true}
                />
                <FeatureItem
                  feature="Signaux de trading automatisés"
                  included={true}
                />
                <FeatureItem
                  feature="Rapports PDF exportables"
                  included={true}
                />
                <FeatureItem
                  feature="Support prioritaire"
                  included={true}
                />
              </View>

              {/* CTA Button */}
              <Pressable
                onPress={() => handleUpgrade('premium')}
                disabled={tier === 'premium' || loading}
                className={cn(
                  'py-3 rounded-lg',
                  tier === 'premium' ? 'bg-muted' : 'bg-success'
                )}
              >
                <Text className={cn(
                  'text-center font-semibold',
                  tier === 'premium' ? 'text-foreground' : 'text-background'
                )}>
                  {tier === 'premium' ? 'Plan actuel' : 'Mettre à niveau'}
                </Text>
              </Pressable>
            </View>
          );
        })}

        {/* Info */}
        <View className="bg-surface rounded-lg p-4 border border-border mt-6">
          <Text className="text-sm text-muted mb-2">
            💳 Paiement sécurisé via Stripe
          </Text>
          <Text className="text-sm text-muted mb-2">
            🔄 Annulation facile à tout moment
          </Text>
          <Text className="text-xs text-muted">
            Les prix affichés sont en USD. Les taxes peuvent s'appliquer selon votre localisation.
          </Text>
        </View>

        {/* Affiliation Info */}
        <View className="bg-primary/10 rounded-lg p-4 border border-primary mt-6 mb-8">
          <Text className="text-sm font-semibold text-primary mb-2">
            🤝 Partenaires
          </Text>
          <Text className="text-xs text-foreground">
            Accédez à des liens d'affiliation Binance et Kraken pour gagner des commissions supplémentaires.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * Feature Item Component
 */
function FeatureItem({ feature, included }: { feature: string; included: boolean }) {
  return (
    <View className="flex-row items-center gap-3">
      <Text className={included ? 'text-success text-lg' : 'text-muted text-lg'}>
        {included ? '✓' : '✗'}
      </Text>
      <Text className={included ? 'text-foreground' : 'text-muted'}>
        {feature}
      </Text>
    </View>
  );
}
