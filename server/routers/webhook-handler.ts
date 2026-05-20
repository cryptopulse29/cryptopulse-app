/**
 * Gestionnaire des webhooks Stripe
 * Traite les événements de paiement et met à jour les abonnements
 */

import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import Stripe from 'stripe';
import crypto from 'crypto';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

/**
 * Schéma de validation pour les webhooks
 */
const webhookEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({
    object: z.record(z.string(), z.any()),
  }),
});

/**
 * Router pour les webhooks
 */
export const webhookRouter = router({
  /**
   * Gérer les événements Stripe
   * Appelé par Stripe quand un événement se produit
   */
  handleStripeEvent: publicProcedure
    .input(
      z.object({
        event: z.record(z.string(), z.any()),
        signature: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Vérifier la signature du webhook
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!webhookSecret) {
          throw new Error('Webhook secret not configured');
        }

        // Reconstituer le raw body pour la vérification
        const rawBody = JSON.stringify(input.event);
        const computedSignature = crypto
          .createHmac('sha256', webhookSecret)
          .update(rawBody)
          .digest('hex');

        if (computedSignature !== input.signature) {
          throw new Error('Invalid webhook signature');
        }

        // Parser l'événement
        const event = webhookEventSchema.parse(input.event) as any;

        // Traiter l'événement selon son type
        switch (event.type) {
          case 'payment_intent.succeeded':
            await handlePaymentSucceeded(event.data.object as any);
            break;

          case 'payment_intent.payment_failed':
            await handlePaymentFailed(event.data.object as any);
            break;

          case 'customer.subscription.created':
            await handleSubscriptionCreated(event.data.object as any);
            break;

          case 'customer.subscription.updated':
            await handleSubscriptionUpdated(event.data.object as any);
            break;

          case 'customer.subscription.deleted':
            await handleSubscriptionDeleted(event.data.object as any);
            break;

          case 'invoice.payment_succeeded':
            await handleInvoicePaymentSucceeded(event.data.object as any);
            break;

          case 'charge.refunded':
            await handleChargeRefunded(event.data.object as any);
            break;

          default:
            console.log(`Unhandled event type: ${event.type}`);
        }

        return {
          success: true,
          eventId: event.id,
          eventType: event.type,
        };
      } catch (error) {
        console.error('Error handling webhook:', error);
        throw new Error(
          `Failed to handle webhook: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),
});

/**
 * Gestionnaires d'événements
 */

async function handlePaymentSucceeded(paymentIntent: any): Promise<void> {
  console.log(`✅ Payment succeeded: ${paymentIntent.id}`);
  console.log(`   Customer: ${paymentIntent.customer}`);
  console.log(`   Amount: $${(paymentIntent.amount || 0) / 100}`);

  // TODO: Mettre à jour la base de données avec le paiement réussi
  // TODO: Envoyer un email de confirmation
  // TODO: Activer l'abonnement utilisateur
}

async function handlePaymentFailed(paymentIntent: any): Promise<void> {
  console.log(`❌ Payment failed: ${paymentIntent.id}`);
  console.log(`   Customer: ${paymentIntent.customer}`);
  console.log(`   Reason: ${paymentIntent.last_payment_error?.message}`);

  // TODO: Mettre à jour la base de données avec l'échec du paiement
  // TODO: Envoyer un email d'alerte
  // TODO: Désactiver l'abonnement utilisateur
}

async function handleSubscriptionCreated(subscription: any): Promise<void> {
  console.log(`✅ Subscription created: ${subscription.id}`);
  console.log(`   Customer: ${subscription.customer}`);
  console.log(`   Status: ${subscription.status}`);
  console.log(`   Current Period End: ${new Date(subscription.current_period_end * 1000)}`);

  // TODO: Créer l'enregistrement d'abonnement dans la base de données
  // TODO: Envoyer un email de bienvenue
  // TODO: Activer les fonctionnalités premium
}

async function handleSubscriptionUpdated(subscription: any): Promise<void> {
  console.log(`🔄 Subscription updated: ${subscription.id}`);
  console.log(`   Status: ${subscription.status}`);

  // TODO: Mettre à jour l'abonnement dans la base de données
  // TODO: Envoyer un email de notification
}

async function handleSubscriptionDeleted(subscription: any): Promise<void> {
  console.log(`❌ Subscription deleted: ${subscription.id}`);
  console.log(`   Customer: ${subscription.customer}`);

  // TODO: Marquer l'abonnement comme annulé dans la base de données
  // TODO: Envoyer un email de confirmation d'annulation
  // TODO: Désactiver les fonctionnalités premium
}

async function handleInvoicePaymentSucceeded(invoice: any): Promise<void> {
  console.log(`✅ Invoice payment succeeded: ${invoice.id}`);
  console.log(`   Customer: ${invoice.customer}`);
  console.log(`   Amount: $${(invoice.amount_paid || 0) / 100}`);

  // TODO: Mettre à jour la base de données avec le paiement de facture
  // TODO: Envoyer un reçu par email
}

async function handleChargeRefunded(charge: any): Promise<void> {
  console.log(`💰 Charge refunded: ${charge.id}`);
  console.log(`   Amount: $${(charge.amount_refunded || 0) / 100}`);
  console.log(`   Reason: ${charge.refund_reason}`);

  // TODO: Mettre à jour la base de données avec le remboursement
  // TODO: Envoyer un email de confirmation de remboursement
  // TODO: Désactiver l'abonnement si nécessaire
}
