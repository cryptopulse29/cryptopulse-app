/**
 * Login Screen
 * Social authentication with Apple and Google
 */

import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useAuth } from '@/lib/auth-context';
import {
  signInWithApple,
  signInWithGoogle,
  isAppleAuthenticationAvailable,
} from '@/lib/services/auth-social';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAppleAvailability();
  }, []);

  const checkAppleAvailability = async () => {
    const available = await isAppleAuthenticationAvailable();
    setAppleAvailable(available);
  };

  const handleAppleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await signInWithApple();

      if (!result.success || !result.user || !result.token) {
        setError(result.error || 'Sign in failed');
        return;
      }

      await signIn(result.user, result.token);
      router.replace('/');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Get Google OAuth credentials from environment
      const clientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '';
      const redirectUrl = process.env.EXPO_PUBLIC_GOOGLE_REDIRECT_URL || '';

      if (!clientId || !redirectUrl) {
        setError('Google authentication not configured');
        return;
      }

      const result = await signInWithGoogle(clientId, redirectUrl);

      if (!result.success || !result.user || !result.token) {
        setError(result.error || 'Sign in failed');
        return;
      }

      await signIn(result.user, result.token);
      router.replace('/');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-6">
        <View className="flex-1 justify-center gap-8">
          {/* Header */}
          <View className="items-center gap-3 mb-4">
            <Text className="text-4xl font-bold text-foreground">CryptoPulse</Text>
            <Text className="text-muted text-center">
              Analysez les altcoins et identifiez les opportunités de croissance
            </Text>
          </View>

          {/* Features */}
          <View className="bg-surface rounded-lg p-4 gap-3 mb-6">
            <View className="flex-row gap-3">
              <Text className="text-2xl">📊</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Analyse Intelligente</Text>
                <Text className="text-muted text-sm">
                  Scoring automatique des altcoins prometteurs
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              <Text className="text-2xl">🔔</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Alertes en Temps Réel</Text>
                <Text className="text-muted text-sm">
                  Notifications push pour les prix et signaux
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              <Text className="text-2xl">💰</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Affiliations Rémunérées</Text>
                <Text className="text-muted text-sm">
                  Gagnez des commissions en partageant
                </Text>
              </View>
            </View>
          </View>

          {/* Error Message */}
          {error && (
            <View className="bg-error/10 border border-error rounded-lg p-3">
              <Text className="text-error text-sm">{error}</Text>
            </View>
          )}

          {/* Sign In Buttons */}
          <View className="gap-3">
            {appleAvailable && (
              <Pressable
                onPress={handleAppleSignIn}
                disabled={loading}
                className="bg-foreground rounded-lg py-3 px-4 items-center active:opacity-80"
              >
                <Text className="text-background font-semibold flex-row gap-2">
                  🍎 Se connecter avec Apple
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleGoogleSignIn}
              disabled={loading}
              className="bg-primary rounded-lg py-3 px-4 items-center active:opacity-80"
            >
              <Text className="text-background font-semibold">
                🔍 Se connecter avec Google
              </Text>
            </Pressable>
          </View>

          {/* Terms */}
          <Text className="text-muted text-xs text-center">
            En vous connectant, vous acceptez nos conditions d'utilisation et notre politique de
            confidentialité
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
