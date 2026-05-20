/**
 * Script pour créer automatiquement un webhook Stripe
 * Utilise l'API Stripe pour créer le webhook sans passer par le dashboard
 */

import Stripe from 'stripe';

// Initialiser Stripe avec la clé secrète
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

/**
 * Créer un webhook Stripe
 */
async function createWebhook(): Promise<void> {
  try {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`  CryptoPulse - Création du Webhook Stripe`);
    console.log(`${'='.repeat(60)}\n`);

    // URL du webhook
    const webhookUrl = 'http://localhost:3000/api/webhooks/stripe';

    console.log(`📝 Création du webhook...`);
    console.log(`   URL : ${webhookUrl}`);
    console.log(`   Événements : payment_intent, subscription, invoice\n`);

    // Événements à écouter
    const enabledEvents = [
      'payment_intent.succeeded',
      'payment_intent.payment_failed',
      'customer.subscription.created',
      'customer.subscription.updated',
      'customer.subscription.deleted',
      'invoice.payment_succeeded',
      'invoice.payment_failed',
      'charge.refunded',
    ];

    // Créer le webhook
    const endpoint = await stripe.webhookEndpoints.create({
      url: webhookUrl,
      enabled_events: enabledEvents as any,
      api_version: '2026-04-22' as any,
    });

    console.log(`✅ Webhook créé avec succès !\n`);
    console.log(`📌 Informations du Webhook :`);
    console.log(`   ID : ${endpoint.id}`);
    console.log(`   URL : ${endpoint.url}`);
    console.log(`   Statut : ${endpoint.status}`);
    console.log(`   Événements : ${(endpoint.enabled_events as any).length} événements\n`);

    // Afficher le Signing Secret
    console.log(`🔐 Signing Secret (à configurer dans .env.local) :`);
    console.log(`   ${endpoint.secret}\n`);

    // Créer la commande pour configurer le secret
    console.log(`📋 Commande pour configurer le secret :`);
    console.log(`   export STRIPE_WEBHOOK_SECRET="${endpoint.secret}"\n`);

    console.log(`✅ Webhook configuré ! Vous pouvez maintenant :`);
    console.log(`   1. Ajouter le Signing Secret à votre .env.local`);
    console.log(`   2. Redémarrer votre serveur backend`);
    console.log(`   3. Tester les paiements\n`);

    console.log(`${'='.repeat(60)}\n`);
  } catch (error) {
    console.error(`\n❌ Erreur lors de la création du webhook :`, error);
    process.exit(1);
  }
}

// Exécuter
createWebhook().catch(console.error);
