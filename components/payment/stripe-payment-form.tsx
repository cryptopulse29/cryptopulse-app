/**
 * Composant de Formulaire de Paiement Stripe
 * Intègre Stripe React Native pour les paiements sécurisés
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { useSecurePayment } from '@/hooks/use-secure-payment';
import {
  StripeProvider,
  useStripe,
  CardField,
  CardFieldInput,
} from '@stripe/stripe-react-native';

interface StripePaymentFormProps {
  priceId: string;
  priceName: string;
  amount: number;
  email: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

/**
 * Composant interne pour le formulaire de paiement
 * Doit être utilisé à l'intérieur de StripeProvider
 */
function StripePaymentFormContent({
  priceId,
  priceName,
  amount,
  email,
  onSuccess,
  onError,
}: StripePaymentFormProps) {
  const { createPaymentIntent, confirmPayment, loading, error } = useSecurePayment();
  const { confirmPaymentSheetPayment, presentPaymentSheet, initPaymentSheet } = useStripe();
  const [step, setStep] = useState<'initial' | 'payment' | 'processing'>('initial');
  const [cardDetails, setCardDetails] = useState<CardFieldInput.Details | null>(null);
  const [paymentSheetReady, setPaymentSheetReady] = useState(false);

  /**
   * Initialiser le PaymentSheet
   */
  useEffect(() => {
    initializePaymentSheet();
  }, []);

  const initializePaymentSheet = async () => {
    try {
      // Créer l'intention de paiement
      const paymentResult = await createPaymentIntent(priceId, email);

      if (!paymentResult.success || !paymentResult.clientSecret) {
        console.error('Failed to create payment intent:', paymentResult.error);
        return;
      }

      // Initialiser le PaymentSheet
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: 'CryptoPulse',
        customerId: email,
        paymentIntentClientSecret: paymentResult.clientSecret,
        allowsDelayedPaymentMethods: true,
        defaultBillingDetails: {
          email: email,
        },
      });

      if (initError) {
        console.error('Failed to initialize payment sheet:', initError);
        onError?.(initError.message);
        return;
      }

      setPaymentSheetReady(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Error initializing payment sheet:', errorMessage);
      onError?.(errorMessage);
    }
  };

  /**
   * Gérer le paiement avec PaymentSheet
   */
  const handlePaymentSheet = async () => {
    try {
      setStep('processing');

      // Présenter le PaymentSheet
      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        Alert.alert('Erreur', presentError.message);
        onError?.(presentError.message);
        setStep('initial');
        return;
      }

      // Confirmer le paiement
      const confirmResult = await confirmPaymentSheetPayment();

      if (confirmResult.error) {
        Alert.alert('Erreur', confirmResult.error.message);
        onError?.(confirmResult.error.message);
        setStep('initial');
        return;
      }

      // Vérifier le statut du paiement
      if (confirmResult && 'paymentIntentId' in confirmResult && confirmResult.paymentIntentId) {
        Alert.alert('Succès', `Paiement de $${amount} réussi !`);
        onSuccess?.();
        setStep('initial');
      } else {
        Alert.alert('Erreur', 'Le paiement n\'a pas été confirmé');
        onError?.('Payment not confirmed');
        setStep('initial');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      Alert.alert('Erreur', errorMessage);
      onError?.(errorMessage);
      setStep('initial');
    }
  };

  /**
   * Gérer le paiement avec CardField (fallback pour web)
   */
  const handleCardPayment = async () => {
    try {
      setStep('processing');

      if (!cardDetails?.complete) {
        Alert.alert('Erreur', 'Veuillez remplir tous les champs de la carte');
        setStep('initial');
        return;
      }

      // Créer l'intention de paiement
      const paymentResult = await createPaymentIntent(priceId, email);

      if (!paymentResult.success || !paymentResult.clientSecret) {
        Alert.alert('Erreur', paymentResult.error || 'Impossible de créer le paiement');
        onError?.(paymentResult.error || 'Unknown error');
        setStep('initial');
        return;
      }

      // Confirmer le paiement avec les détails de la carte
      const cardDetailsString = JSON.stringify(cardDetails);
      const confirmResult = await confirmPayment(
        paymentResult.clientSecret,
        cardDetailsString
      );

      if (confirmResult.success) {
        Alert.alert('Succès', `Paiement de $${amount} réussi !`);
        onSuccess?.();
        setStep('initial');
      } else {
        Alert.alert('Erreur', confirmResult.error || 'Le paiement a échoué');
        onError?.(confirmResult.error || 'Payment failed');
        setStep('initial');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      Alert.alert('Erreur', errorMessage);
      onError?.(errorMessage);
      setStep('initial');
    }
  };

  return (
    <View className="bg-surface rounded-lg p-4 border border-border">
      {/* En-tête */}
      <Text className="text-lg font-semibold text-foreground mb-2">{priceName}</Text>
      <Text className="text-sm text-muted mb-4">Montant : ${amount}</Text>

      {/* Affichage des erreurs */}
      {error && (
        <View className="bg-error/10 border border-error rounded p-3 mb-4">
          <Text className="text-error text-sm">{error}</Text>
        </View>
      )}

      {/* Formulaire de carte (pour web et fallback) */}
      {Platform.OS === 'web' || !paymentSheetReady ? (
        <>
          <View className="mb-4 border border-border rounded-lg overflow-hidden">
            <CardField
              postalCodeEnabled={true}
              placeholders={{
                number: '4242 4242 4242 4242',
              }}
              cardStyle={{
                backgroundColor: '#FFFFFF',
                textColor: '#000000',
                fontSize: 16,
              }}
              style={{
                width: '100%',
                height: 50,
                marginVertical: 8,
              }}
              onCardChange={(details) => {
                setCardDetails(details);
              }}
            />
          </View>

          {/* Bouton de paiement pour CardField */}
          <TouchableOpacity
            onPress={handleCardPayment}
            disabled={loading || step !== 'initial' || !cardDetails?.complete}
            className="bg-primary rounded-lg py-3 items-center justify-center disabled:opacity-50"
          >
            {loading || step === 'processing' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-semibold">Payer ${amount}</Text>
            )}
          </TouchableOpacity>
        </>
      ) : (
        /* Bouton de paiement pour PaymentSheet (iOS/Android) */
        <TouchableOpacity
          onPress={handlePaymentSheet}
          disabled={loading || step !== 'initial' || !paymentSheetReady}
          className="bg-primary rounded-lg py-3 items-center justify-center disabled:opacity-50"
        >
          {loading || step === 'processing' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-semibold">Payer ${amount}</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Note de sécurité */}
      <Text className="text-xs text-muted mt-3 text-center">
        🔒 Paiement sécurisé par Stripe
      </Text>
    </View>
  );
}

/**
 * Composant wrapper avec StripeProvider
 */
export function StripePaymentForm(props: StripePaymentFormProps) {
  const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY;

  if (!publishableKey) {
    return (
      <View className="bg-error/10 border border-error rounded-lg p-4">
        <Text className="text-error font-semibold">Erreur de configuration</Text>
        <Text className="text-error text-sm mt-2">
          STRIPE_PUBLISHABLE_KEY n'est pas configurée
        </Text>
      </View>
    );
  }

  return (
    <StripeProvider publishableKey={publishableKey}>
      <StripePaymentFormContent {...props} />
    </StripeProvider>
  );
}

/**
 * Composant pour afficher les options de paiement
 */
export function PaymentOptions({
  onSelectPrice: onSelectPriceId,
}: {
  onSelectPrice: (priceId: string) => void;
}) {
  const plans = [
    {
      id: 'monthly',
      name: 'Premium Monthly',
      priceId: process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || '',
      amount: 4.99,
      features: ['Alertes illimitées', 'Indicateurs avancés', 'Support prioritaire'],
    },
    {
      id: 'annual',
      name: 'Premium Annual',
      priceId: process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID || '',
      amount: 39.99,
      features: ['Tout du plan mensuel', '33% d\'économies', 'Accès prioritaire aux nouvelles fonctionnalités'],
    },
  ];

  return (
    <View className="gap-4">
      {plans.map((plan) => (
        <TouchableOpacity
          key={plan.id}
          onPress={() => onSelectPriceId(plan.priceId)}
          className="bg-surface rounded-lg p-4 border-2 border-border active:border-primary"
        >
          <View className="flex-row justify-between items-start mb-2">
            <Text className="text-lg font-semibold text-foreground">{plan.name}</Text>
            <Text className="text-2xl font-bold text-primary">${plan.amount}</Text>
          </View>

          {plan.features.map((feature, idx) => (
            <Text key={idx} className="text-sm text-muted mt-1">
              ✓ {feature}
            </Text>
          ))}
        </TouchableOpacity>
      ))}
    </View>
  );
}
