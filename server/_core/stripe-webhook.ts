import Stripe from 'stripe';
import { Request, Response } from 'express';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

/**
 * Gestionnaire de webhooks Stripe
 * Reçoit les événements de paiement de Stripe
 */
export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;
  const body = req.body;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET not configured');
    return res.status(400).json({ error: 'Webhook secret not configured' });
  }

  let event: Stripe.Event;

  try {
    // Vérifier la signature du webhook
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).json({ error: 'Webhook signature verification failed' });
  }

  // Traiter les événements
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        console.log('✅ Payment succeeded:', event.data.object);
        // Mettre à jour la base de données
        // Envoyer une notification à l'utilisateur
        break;

      case 'payment_intent.payment_failed':
        console.log('❌ Payment failed:', event.data.object);
        // Notifier l'utilisateur
        break;

      case 'charge.refunded':
        console.log('💰 Refund processed:', event.data.object);
        // Mettre à jour la base de données
        break;

      case 'customer.subscription.created':
        console.log('📅 Subscription created:', event.data.object);
        // Créer un enregistrement d'abonnement
        break;

      case 'customer.subscription.updated':
        console.log('📅 Subscription updated:', event.data.object);
        // Mettre à jour l'abonnement
        break;

      case 'customer.subscription.deleted':
        console.log('📅 Subscription cancelled:', event.data.object);
        // Annuler l'abonnement
        break;

      default:
        console.log('Unhandled event type:', event.type);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
