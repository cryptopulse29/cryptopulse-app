/**
 * Social Share Buttons Component
 * Displays buttons for sharing alerts and favorites on social media
 */

import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, Modal, ScrollView, Linking } from 'react-native';
import {
  shareAlert,
  shareFavorite,
  generateTwitterShareLink,
  generateTelegramShareLink,
  generateWhatsAppShareLink,
  generateEmailShareLink,
  generateReferralCode,
} from '@/lib/services/social-sharing';
import { cn } from '@/lib/utils';

interface SocialShareButtonsProps {
  type: 'alert' | 'favorite';
  coinSymbol: string;
  coinName?: string;
  alertType?: string;
  targetValue?: number;
  notes?: string;
  userId?: string;
}

export function SocialShareButtons({
  type,
  coinSymbol,
  coinName,
  alertType,
  targetValue,
  notes,
  userId,
}: SocialShareButtonsProps) {
  const [showModal, setShowModal] = useState(false);
  const [referralCode, setReferralCode] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      setReferralCode(generateReferralCode(userId));
    }
  }, [userId]);

  const handleShare = async () => {
    setLoading(true);
    try {
      if (type === 'alert') {
        await shareAlert(coinSymbol, alertType || 'default', targetValue, referralCode);
      } else {
        await shareFavorite(coinSymbol, coinName || coinSymbol, notes, referralCode);
      }
    } catch (error) {
      console.error('Error sharing:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTwitterShare = async () => {
    try {
      const text =
        type === 'alert'
          ? `🚨 Alerte ${coinSymbol} sur CryptoPulse - ${alertType}`
          : `⭐ ${coinSymbol} est mon favori sur CryptoPulse`;
      const url = generateTwitterShareLink(text, referralCode);
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening Twitter:', error);
    }
  };

  const handleTelegramShare = async () => {
    try {
      const text =
        type === 'alert'
          ? `🚨 Alerte ${coinSymbol} sur CryptoPulse`
          : `⭐ ${coinSymbol} - Favori CryptoPulse`;
      const url = generateTelegramShareLink(text, referralCode);
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening Telegram:', error);
    }
  };

  const handleWhatsAppShare = async () => {
    try {
      const text =
        type === 'alert'
          ? `🚨 Alerte ${coinSymbol} sur CryptoPulse`
          : `⭐ ${coinSymbol} - Favori CryptoPulse`;
      const url = generateWhatsAppShareLink(text, referralCode);
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
    }
  };

  const handleEmailShare = async () => {
    try {
      const subject =
        type === 'alert' ? `Alerte CryptoPulse: ${coinSymbol}` : `Favori CryptoPulse: ${coinSymbol}`;
      const text =
        type === 'alert'
          ? `Découvrez cette alerte de prix sur ${coinSymbol}`
          : `Découvrez ${coinSymbol}, mon favori sur CryptoPulse`;
      const url = generateEmailShareLink(subject, text, referralCode);
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening email:', error);
    }
  };

  return (
    <>
      {/* Share Button */}
      <Pressable
        onPress={() => setShowModal(true)}
        disabled={loading}
        className={cn('bg-primary rounded-lg px-4 py-2 items-center', loading && 'opacity-50')}
      >
        <Text className="text-background font-semibold">
          {loading ? 'Partage...' : '📤 Partager'}
        </Text>
      </Pressable>

      {/* Share Modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-surface rounded-lg w-full max-w-sm p-6">
            <Text className="text-foreground font-semibold text-lg mb-4">
              Partager {type === 'alert' ? 'l\'alerte' : 'le favori'}
            </Text>

            <ScrollView className="gap-3 mb-4">
              {/* Native Share */}
              <Pressable
                onPress={handleShare}
                className="bg-background border border-border rounded-lg p-4 flex-row items-center gap-3"
              >
                <Text className="text-2xl">📱</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">Partage Natif</Text>
                  <Text className="text-muted text-xs">Partager via l'app de votre choix</Text>
                </View>
              </Pressable>

              {/* Twitter */}
              <Pressable
                onPress={handleTwitterShare}
                className="bg-background border border-border rounded-lg p-4 flex-row items-center gap-3"
              >
                <Text className="text-2xl">𝕏</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">Twitter/X</Text>
                  <Text className="text-muted text-xs">Partager sur Twitter</Text>
                </View>
              </Pressable>

              {/* Telegram */}
              <Pressable
                onPress={handleTelegramShare}
                className="bg-background border border-border rounded-lg p-4 flex-row items-center gap-3"
              >
                <Text className="text-2xl">✈️</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">Telegram</Text>
                  <Text className="text-muted text-xs">Partager sur Telegram</Text>
                </View>
              </Pressable>

              {/* WhatsApp */}
              <Pressable
                onPress={handleWhatsAppShare}
                className="bg-background border border-border rounded-lg p-4 flex-row items-center gap-3"
              >
                <Text className="text-2xl">💬</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">WhatsApp</Text>
                  <Text className="text-muted text-xs">Partager sur WhatsApp</Text>
                </View>
              </Pressable>

              {/* Email */}
              <Pressable
                onPress={handleEmailShare}
                className="bg-background border border-border rounded-lg p-4 flex-row items-center gap-3"
              >
                <Text className="text-2xl">✉️</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">Email</Text>
                  <Text className="text-muted text-xs">Partager par email</Text>
                </View>
              </Pressable>

              {/* Referral Info */}
              {referralCode && (
                <View className="bg-primary/10 border border-primary rounded-lg p-3">
                  <Text className="text-primary font-semibold text-sm mb-1">Code de Parrainage</Text>
                  <Text className="text-muted text-xs">
                    Votre code: {referralCode}
                  </Text>
                  <Text className="text-muted text-xs mt-1">
                    Gagnez des commissions quand vos amis s'abonnent!
                  </Text>
                </View>
              )}
            </ScrollView>

            {/* Close Button */}
            <Pressable
              onPress={() => setShowModal(false)}
              className="bg-border rounded-lg py-2 items-center"
            >
              <Text className="text-foreground font-semibold">Fermer</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}
