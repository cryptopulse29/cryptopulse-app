/**
 * Stripe Webhook Handler
 * Traite les événements Stripe et met à jour la base de données
 */

import { Router, Request, Response } from 'express';
import Stripe from 'stripe';

// Initialiser Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

const router = Router();

// Clé secrète du webhook (à configurer dans Stripe)
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

/**
 * Vérifier la signature du webhook
 */
function verifyWebhookSignature(
  body: string,
  signature: string,
  secret: string
): Stripe.Event | null {
  try {
    return stripe.webhooks.constructEvent(body, signature, secret);
  } catch (error) {
    console.error('Erreur de vérification de signature webhook :', error);
    return null;
  }
}

/**
 * Gérer l'événement payment_intent.succeeded
 */
async function handlePaymentIntentSucceeded(event: Stripe.PaymentIntentSucceededEvent): Promise<void> {
  const paymentIntent = event.data.object;

  console.log(`✅ Paiement réussi : ${paymentIntent.id}`);
  console.log(`   Montant : ${paymentIntent.amount / 100} ${paymentIntent.currency.toUpperCase()}`);
  console.log(`   Client : ${paymentIntent.customer}`);

  // TODO: Mettre à jour la base de données
  // - Créer ou mettre à jour l'abonnement utilisateur
  // - Enregistrer la transaction
  // - Envoyer un email de confirmation
}

/**
 * Gérer l'événement payment_intent.payment_failed
 */
async function handlePaymentIntentFailed(event: Stripe.PaymentIntentPaymentFailedEvent): Promise<void> {
  const paymentIntent = event.data.object;

  console.error(`❌ Paiement échoué : ${paymentIntent.id}`);
  console.error(`   Raison : ${paymentIntent.last_payment_error?.message}`);

  // TODO: Mettre à jour la base de données
  // - Enregistrer l'échec du paiement
  // - Envoyer un email d'alerte
  // - Permettre à l'utilisateur de réessayer
}

/**
 * Gérer l'événement customer.subscription.created
 */
async function handleSubscriptionCreated(event: Stripe.CustomerSubscriptionCreatedEvent): Promise<void> {
  const subscription = event.data.object;

  console.log(`✅ Abonnement créé : ${subscription.id}`);
  console.log(`   Client : ${subscription.customer}`);
  console.log(`   Statut : ${subscription.status}`);

  // TODO: Mettre à jour la base de données
  // - Créer un enregistrement d'abonnement
  // - Activer les features premium
  // - Envoyer un email de bienvenue
}

/**
 * Gérer l'événement customer.subscription.updated
 */
async function handleSubscriptionUpdated(event: Stripe.CustomerSubscriptionUpdatedEvent): Promise<void> {
  const subscription = event.data.object;

  console.log(`🔄 Abonnement mis à jour : ${subscription.id}`);
  console.log(`   Statut : ${subscription.status}`);

  // TODO: Mettre à jour la base de données
  // - Mettre à jour l'enregistrement d'abonnement
  // - Ajuster les features en fonction du nouveau plan
}

/**
 * Gérer l'événement customer.subscription.deleted
 */
async function handleSubscriptionDeleted(event: Stripe.CustomerSubscriptionDeletedEvent): Promise<void> {
  const subscription = event.data.object;

  console.log(`❌ Abonnement annulé : ${subscription.id}`);
  console.log(`   Client : ${subscription.customer}`);

  // TODO: Mettre à jour la base de données
  // - Marquer l'abonnement comme annulé
  // - Désactiver les features premium
  // - Envoyer un email de confirmation d'annulation
}

/**
 * Gérer l'événement invoice.payment_succeeded
 */
async function handleInvoicePaymentSucceeded(event: Stripe.InvoicePaymentSucceededEvent): Promise<void> {
  const invoice = event.data.object;

  console.log(`✅ Facture payée : ${invoice.id}`);
  console.log(`   Montant : ${invoice.amount_paid / 100} ${invoice.currency.toUpperCase()}`);

  // TODO: Mettre à jour la base de données
  // - Enregistrer le paiement de la facture
  // - Envoyer un email de confirmation
}

/**
 * Gérer l'événement invoice.payment_failed
 */
async function handleInvoicePaymentFailed(event: Stripe.InvoicePaymentFailedEvent): Promise<void> {
  const invoice = event.data.object;

  console.error(`❌ Paiement de facture échoué : ${invoice.id}`);
  console.error(`   Montant : ${invoice.amount_due / 100} ${invoice.currency.toUpperCase()}`);

  // TODO: Mettre à jour la base de données
  // - Enregistrer l'échec du paiement
  // - Envoyer un email d'alerte
  // - Permettre à l'utilisateur de réessayer
}

/**
 * Gérer l'événement charge.refunded
 */
async function handleChargeRefunded(event: Stripe.ChargeRefundedEvent): Promise<void> {
  const charge = event.data.object;

  console.log(`💰 Remboursement traité : ${charge.id}`);
  console.log(`   Montant remboursé : ${charge.amount_refunded / 100} ${charge.currency.toUpperCase()}`);

  // TODO: Mettre à jour la base de données
  // - Enregistrer le remboursement
  // - Ajuster l'abonnement si nécessaire
  // - Envoyer un email de confirmation
}

/**
 * Endpoint webhook Stripe
 */
router.post('/stripe', (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'] as string;

  if (!signature) {
    console.error('❌ Signature webhook manquante');
    res.status(400).json({ error: 'Signature manquante' });
    return;
  }

  // Vérifier la signature
  const event = verifyWebhookSignature(req.body, signature, webhookSecret);

  if (!event) {
    console.error('❌ Signature webhook invalide');
    res.status(400).json({ error: 'Signature invalide' });
    return;
  }

  console.log(`\n📨 Événement Stripe reçu : ${event.type}`);

  try {
    // Traiter l'événement
    switch (event.type) {
      case 'payment_intent.succeeded':
        handlePaymentIntentSucceeded(event as Stripe.PaymentIntentSucceededEvent);
        break;

      case 'payment_intent.payment_failed':
        handlePaymentIntentFailed(event as Stripe.PaymentIntentPaymentFailedEvent);
        break;

      case 'customer.subscription.created':
        handleSubscriptionCreated(event as Stripe.CustomerSubscriptionCreatedEvent);
        break;

      case 'customer.subscription.updated':
        handleSubscriptionUpdated(event as Stripe.CustomerSubscriptionUpdatedEvent);
        break;

      case 'customer.subscription.deleted':
        handleSubscriptionDeleted(event as Stripe.CustomerSubscriptionDeletedEvent);
        break;

      case 'invoice.payment_succeeded':
        handleInvoicePaymentSucceeded(event as Stripe.InvoicePaymentSucceededEvent);
        break;

      case 'invoice.payment_failed':
        handleInvoicePaymentFailed(event as Stripe.InvoicePaymentFailedEvent);
        break;

      case 'charge.refunded':
        handleChargeRefunded(event as Stripe.ChargeRefundedEvent);
        break;

      default:
        console.log(`⚠️ Événement non géré : ${event.type}`);
    }

    // Répondre à Stripe
    res.json({ received: true });
  } catch (error) {
    console.error(`❌ Erreur lors du traitement du webhook :`, error);
    res.status(500).json({ error: 'Erreur interne' });
  }
});

export default router;
