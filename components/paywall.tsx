/**
 * Paywall Component
 * Displays when user reaches feature limits
 */

import { View, Text, Pressable, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export interface PaywallProps {
  visible: boolean;
  feature: string;
  description: string;
  onClose: () => void;
}

export function Paywall({ visible, feature, description, onClose }: PaywallProps) {
  const router = useRouter();

  const handleUpgrade = () => {
    onClose();
    router.push('/pricing');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* Backdrop */}
      <Pressable
        onPress={onClose}
        className="flex-1 bg-black/50 justify-end"
      >
        {/* Paywall Card */}
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="bg-surface rounded-t-3xl p-6 pb-8"
        >
          {/* Close Button */}
          <Pressable
            onPress={onClose}
            className="mb-4"
          >
            <Text className="text-right text-muted text-lg">✕</Text>
          </Pressable>

          {/* Icon */}
          <View className="mb-4">
            <Text className="text-4xl text-center">🔒</Text>
          </View>

          {/* Title */}
          <Text className="text-2xl font-bold text-foreground text-center mb-2">
            Fonctionnalité Premium
          </Text>

          {/* Feature Name */}
          <Text className="text-lg font-semibold text-primary text-center mb-4">
            {feature}
          </Text>

          {/* Description */}
          <Text className="text-sm text-muted text-center mb-6 leading-relaxed">
            {description}
          </Text>

          {/* Benefits */}
          <View className="bg-primary/10 rounded-lg p-4 mb-6 border border-primary">
            <Text className="text-sm font-semibold text-primary mb-3">
              Débloquez avec Premium :
            </Text>
            <View className="gap-2">
              <BenefitItem text="Alertes illimitées" />
              <BenefitItem text="Historique complet (1 an)" />
              <BenefitItem text="Indicateurs avancés" />
              <BenefitItem text="Signaux de trading" />
              <BenefitItem text="Rapports PDF" />
            </View>
          </View>

          {/* CTA Buttons */}
          <Pressable
            onPress={handleUpgrade}
            className="bg-primary py-3 rounded-lg mb-3"
          >
            <Text className="text-center text-background font-semibold text-lg">
              Mettre à niveau
            </Text>
          </Pressable>

          <Pressable
            onPress={onClose}
            className="bg-border py-3 rounded-lg"
          >
            <Text className="text-center text-foreground font-semibold">
              Peut-être plus tard
            </Text>
          </Pressable>

          {/* Info */}
          <Text className="text-xs text-muted text-center mt-4">
            Essai gratuit disponible • Annulation facile
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/**
 * Benefit Item Component
 */
function BenefitItem({ text }: { text: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <Text className="text-success">✓</Text>
      <Text className="text-sm text-foreground">{text}</Text>
    </View>
  );
}
