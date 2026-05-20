/**
 * Hook pour gérer les paiements Stripe de manière sécurisée
 * Utilise les endpoints backend pour traiter les paiements
 */

import { useState } from 'react';
import { trpc } from '@/lib/trpc';

export interface PaymentState {
  loading: boolean;
  error: string | null;
  success: boolean;
  paymentIntentId: string | null;
  clientSecret: string | null;
}

/**
 * Hook pour gérer les paiements Stripe
 */
export function useSecurePayment() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
    paymentIntentId: null,
    clientSecret: null,
  });

  // Mutations tRPC
  const createPaymentIntentMutation = (trpc as any).payments?.createPaymentIntent?.useMutation?.();
  const confirmPaymentMutation = (trpc as any).payments?.confirmPayment?.useMutation?.();
  const createSubscriptionMutation = (trpc as any).payments?.createSubscription?.useMutation?.();
  const cancelSubscriptionMutation = (trpc as any).payments?.cancelSubscription?.useMutation?.();

  /**
   * Créer une intention de paiement
   */
  const createPaymentIntent = async (
    priceId: string,
    email: string,
    customerId?: string
  ): Promise<{ success: boolean; clientSecret?: string; error?: string }> => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const result = await createPaymentIntentMutation?.mutateAsync?.({
        priceId,
        email,
        customerId,
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        paymentIntentId: result.paymentIntentId,
        clientSecret: result.clientSecret,
      }));

      return {
        success: true,
        clientSecret: result.clientSecret,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  /**
   * Confirmer le paiement
   */
  const confirmPayment = async (
    paymentIntentId: string,
    paymentMethodId: string
  ): Promise<{ success: boolean; status?: string; error?: string }> => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const result = await confirmPaymentMutation.mutateAsync({
        paymentIntentId,
        paymentMethodId,
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        success: result.success,
      }));

      return {
        success: result.success,
        status: result.status,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  /**
   * Créer un abonnement
   */
  const createSubscription = async (
    customerId: string,
    priceId: string
  ): Promise<{ success: boolean; subscriptionId?: string; error?: string }> => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const result = await createSubscriptionMutation.mutateAsync({
        customerId,
        priceId,
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        success: true,
      }));

      return {
        success: true,
        subscriptionId: result.subscriptionId,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  /**
   * Annuler un abonnement
   */
  const cancelSubscription = async (
    subscriptionId: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      await cancelSubscriptionMutation.mutateAsync({
        subscriptionId,
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        success: true,
      }));

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  /**
   * Réinitialiser l'état
   */
  const reset = (): void => {
    setState({
      loading: false,
      error: null,
      success: false,
      paymentIntentId: null,
      clientSecret: null,
    });
  };

  return {
    // État
    ...state,

    // Méthodes
    createPaymentIntent,
    confirmPayment,
    createSubscription,
    cancelSubscription,
    reset,
  };
}
