/**
 * useStripePayment Hook
 * Manages Stripe payment processing
 */

import { useState, useCallback } from 'react';
import { useStripe, usePaymentSheet } from '@stripe/stripe-react-native';
import { STRIPE_PRODUCTS, createPaymentIntent } from '@/lib/services/stripe';

export interface PaymentState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

export function useStripePayment(userId: string, email: string) {
  const { initPaymentSheet, presentPaymentSheet } = usePaymentSheet();
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const processPayment = useCallback(
    async (productKey: 'premium_monthly' | 'premium_annual') => {
      try {
        setState({ loading: true, error: null, success: false });

        const product = STRIPE_PRODUCTS[productKey];
        if (!product) {
          throw new Error('Invalid product');
        }

        // Step 1: Create payment intent
        const { clientSecret } = await createPaymentIntent(product.priceId, userId, email);

        // Step 2: Initialize payment sheet
        const { error: sheetError } = await initPaymentSheet({
          paymentIntentClientSecret: clientSecret,
          merchantDisplayName: 'CryptoPulse',
          style: 'alwaysDark',
        });

        if (sheetError) {
          throw new Error(sheetError?.message || 'Failed to initialize payment sheet');
        }

        // Step 3: Present payment sheet
        const { error: presentError } = await presentPaymentSheet();

        if (presentError) {
          throw new Error(presentError.message);
        }

        // Payment successful
        setState({ loading: false, error: null, success: true });
        return { success: true };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Payment failed';
        setState({ loading: false, error: errorMessage, success: false });
        return { success: false, error: errorMessage };
      }
    },
    [userId, email, initPaymentSheet, presentPaymentSheet]
  );

  const reset = useCallback(() => {
    setState({ loading: false, error: null, success: false });
  }, []);

  return {
    ...state,
    processPayment,
    reset,
  };
}
