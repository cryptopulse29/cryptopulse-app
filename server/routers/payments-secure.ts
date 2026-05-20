/**
 * Router sécurisé pour traiter les paiements Stripe
 * Utilise Stripe Elements et PaymentIntents pour la sécurité
 */

import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

/**
 * Schéma de validation pour la création d'une intention de paiement
 */
const createPaymentIntentSchema = z.object({
  priceId: z.string().startsWith('price_'),
  customerId: z.string().optional(),
  email: z.string().email(),
});

/**
 * Schéma de validation pour la confirmation du paiement
 */
const confirmPaymentSchema = z.object({
  paymentIntentId: z.string().startsWith('pi_'),
  paymentMethodId: z.string().startsWith('pm_'),
});

/**
 * Router de paiements sécurisé
 */
export const paymentsRouter = router({
  /**
   * Créer une intention de paiement
   * Utilisé pour initialiser le flux de paiement
   */
  createPaymentIntent: publicProcedure
    .input(createPaymentIntentSchema)
    .mutation(async ({ input }) => {
      try {
        // Récupérer le prix
        const price = await stripe.prices.retrieve(input.priceId);

        if (!price.unit_amount) {
          throw new Error('Invalid price');
        }

        // Créer ou récupérer le client
        let customerId = input.customerId;

        if (!customerId) {
          const customer = await stripe.customers.create({
            email: input.email,
            description: `CryptoPulse Premium User - ${input.email}`,
          });
          customerId = customer.id;
        }

        // Créer l'intention de paiement
        const paymentIntent = await stripe.paymentIntents.create({
          amount: price.unit_amount,
          currency: price.currency,
          customer: customerId,
          description: `CryptoPulse Premium - ${price.nickname || 'Subscription'}`,
          metadata: {
            priceId: input.priceId,
            email: input.email,
          },
        });

        return {
          success: true,
          paymentIntentId: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
          customerId: customerId,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
        };
      } catch (error) {
        console.error('Error creating payment intent:', error);
        throw new Error(
          `Failed to create payment intent: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Confirmer le paiement
   * Utilisé après que l'utilisateur ait entré ses informations de paiement
   */
  confirmPayment: publicProcedure
    .input(confirmPaymentSchema)
    .mutation(async ({ input }) => {
      try {
        // Attacher la méthode de paiement à l'intention
        const paymentIntent = await stripe.paymentIntents.confirm(input.paymentIntentId, {
          payment_method: input.paymentMethodId,
        });

        if (paymentIntent.status === 'succeeded') {
          return {
            success: true,
            status: 'succeeded',
            paymentIntentId: paymentIntent.id,
            customerId: paymentIntent.customer,
            message: 'Payment successful',
          };
        } else if (paymentIntent.status === 'requires_action') {
          return {
            success: false,
            status: 'requires_action',
            paymentIntentId: paymentIntent.id,
            clientSecret: paymentIntent.client_secret,
            message: 'Additional authentication required',
          };
        } else {
          return {
            success: false,
            status: paymentIntent.status,
            paymentIntentId: paymentIntent.id,
            message: `Payment failed: ${paymentIntent.status}`,
          };
        }
      } catch (error) {
        console.error('Error confirming payment:', error);
        throw new Error(
          `Failed to confirm payment: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Récupérer le statut d'une intention de paiement
   */
  getPaymentStatus: publicProcedure
    .input(z.object({ paymentIntentId: z.string().startsWith('pi_') }))
    .query(async ({ input }) => {
      try {
        const paymentIntent = await stripe.paymentIntents.retrieve(input.paymentIntentId);

        return {
          success: true,
          status: paymentIntent.status,
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          customerId: paymentIntent.customer,
        };
      } catch (error) {
        console.error('Error getting payment status:', error);
        throw new Error(
          `Failed to get payment status: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Créer un abonnement
   * Utilisé pour les paiements récurrents
   */
  createSubscription: publicProcedure
    .input(
      z.object({
        customerId: z.string(),
        priceId: z.string().startsWith('price_'),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const subscription = await stripe.subscriptions.create({
          customer: input.customerId,
          items: [{ price: input.priceId }],
          payment_behavior: 'default_incomplete',
          expand: ['latest_invoice.payment_intent'],
        } as any);

        return {
          success: true,
          subscriptionId: subscription.id,
          status: subscription.status,
          currentPeriodEnd: (subscription as any).current_period_end,
        };
      } catch (error) {
        console.error('Error creating subscription:', error);
        throw new Error(
          `Failed to create subscription: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Annuler un abonnement
   */
  cancelSubscription: publicProcedure
    .input(z.object({ subscriptionId: z.string().startsWith('sub_') }))
    .mutation(async ({ input }) => {
      try {
        const subscription = await (stripe.subscriptions as any).del(input.subscriptionId);

        return {
          success: true,
          subscriptionId: subscription.id,
          status: subscription.status,
          canceledAt: subscription.canceled_at,
        };
      } catch (error) {
        console.error('Error canceling subscription:', error);
        throw new Error(
          `Failed to cancel subscription: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),
});
