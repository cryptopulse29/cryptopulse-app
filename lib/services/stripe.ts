/**
 * Stripe Payment Service
 * Manages subscription payments and billing
 */

import { initStripe, useStripe, usePaymentSheet } from '@stripe/stripe-react-native';

// Initialize Stripe (call this once at app startup)
export async function initializeStripe() {
  const publishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || process.env.STRIPE_PUBLISHABLE_KEY || '';
  await initStripe({
    publishableKey,
    merchantIdentifier: 'merchant.com.cryptopulse',
  });
}

export interface StripeProduct {
  id: string;
  name: string;
  description: string;
  priceId: string;
  amount: number; // in cents
  currency: string;
  interval?: 'month' | 'year';
  intervalCount?: number;
}

export interface PaymentIntent {
  clientSecret: string;
  paymentIntentId: string;
}

/**
 * Stripe Products Configuration
 */
export const STRIPE_PRODUCTS: Record<string, StripeProduct> = {
  premium_monthly: {
    id: 'prod_premium_monthly',
    name: 'CryptoPulse Premium',
    description: 'Monthly subscription',
    priceId: 'price_premium_monthly',
    amount: 499, // $4.99
    currency: 'usd',
    interval: 'month',
    intervalCount: 1,
  },
  premium_annual: {
    id: 'prod_premium_annual',
    name: 'CryptoPulse Premium',
    description: 'Annual subscription (save 33%)',
    priceId: 'price_premium_annual',
    amount: 3999, // $39.99
    currency: 'usd',
    interval: 'year',
    intervalCount: 1,
  },
};

/**
 * Create a payment intent for subscription
 * This should be called from your backend
 */
export async function createPaymentIntent(
  priceId: string,
  userId: string,
  email: string
): Promise<PaymentIntent> {
  try {
    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        priceId,
        userId,
        email,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create payment intent');
    }

    const data = await response.json();
    return {
      clientSecret: data.clientSecret,
      paymentIntentId: data.paymentIntentId,
    };
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
}

/**
 * Process subscription payment
 */
export async function processSubscriptionPayment(
  priceId: string,
  userId: string,
  email: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Step 1: Create payment intent on backend
    const { clientSecret } = await createPaymentIntent(priceId, userId, email);

    // Step 2: Initialize payment sheet
    const { error: sheetError } = await usePaymentSheet().initPaymentSheet({
      paymentIntentClientSecret: clientSecret,
      merchantDisplayName: 'CryptoPulse',
      style: 'alwaysDark',
    });

    if (sheetError) {
      return { success: false, error: sheetError.message };
    }

    // Step 3: Present payment sheet
    const { error: presentError } = await usePaymentSheet().presentPaymentSheet();

    if (presentError) {
      return { success: false, error: presentError.message };
    }

    // Step 4: Confirm payment on backend
    const confirmResponse = await fetch('/api/confirm-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        clientSecret,
        userId,
      }),
    });

    if (!confirmResponse.ok) {
      return { success: false, error: 'Payment confirmation failed' };
    }

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Payment processing failed';
    return { success: false, error: errorMessage };
  }
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('/api/cancel-subscription', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
      return { success: false, error: 'Failed to cancel subscription' };
    }

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Cancellation failed';
    return { success: false, error: errorMessage };
  }
}

/**
 * Get subscription status
 */
export async function getSubscriptionStatus(userId: string): Promise<any> {
  try {
    const response = await fetch(`/api/subscription-status?userId=${userId}`);

    if (!response.ok) {
      throw new Error('Failed to fetch subscription status');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    throw error;
  }
}

/**
 * Handle webhook events from Stripe
 * This should be implemented on your backend
 */
export interface StripeWebhookEvent {
  type: string;
  data: {
    object: {
      id: string;
      customer: string;
      subscription?: string;
      status?: string;
    };
  };
}

/**
 * Process webhook event
 */
export async function processWebhookEvent(event: StripeWebhookEvent): Promise<void> {
  switch (event.type) {
    case 'customer.subscription.created':
      console.log('Subscription created:', event.data.object.subscription);
      break;

    case 'customer.subscription.updated':
      console.log('Subscription updated:', event.data.object.subscription);
      break;

    case 'customer.subscription.deleted':
      console.log('Subscription cancelled:', event.data.object.subscription);
      break;

    case 'invoice.payment_succeeded':
      console.log('Payment succeeded:', event.data.object.id);
      break;

    case 'invoice.payment_failed':
      console.log('Payment failed:', event.data.object.id);
      break;

    default:
      console.log('Unhandled event type:', event.type);
  }
}
