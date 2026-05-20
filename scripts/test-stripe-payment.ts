/**
 * Script de test pour les paiements Stripe
 * Utilise les clés API Stripe pour tester le flux de paiement
 */

import Stripe from 'stripe';

// Initialiser Stripe avec la clé secrète
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

interface TestPaymentConfig {
  priceId: string;
  email: string;
  description: string;
}

/**
 * Créer un client Stripe de test
 */
async function createTestCustomer(email: string): Promise<string> {
  console.log(`\n📝 Création d'un client de test...`);

  const customer = await stripe.customers.create({
    email,
    description: `Test customer for ${email}`,
  });

  console.log(`✅ Client créé : ${customer.id}`);
  return customer.id;
}

/**
 * Créer une intention de paiement
 */
async function createPaymentIntent(
  priceId: string,
  customerId: string,
  description: string
): Promise<{ clientSecret: string; paymentIntentId: string }> {
  console.log(`\n💳 Création d'une intention de paiement...`);

  // Récupérer le prix
  const price = await stripe.prices.retrieve(priceId);

  if (!price.unit_amount) {
    throw new Error('Prix invalide');
  }

  // Créer l'intention de paiement
  const paymentIntent = await stripe.paymentIntents.create({
    amount: price.unit_amount,
    currency: price.currency,
    customer: customerId,
    description,
    metadata: {
      priceId,
      testMode: 'true',
    },
  });

  console.log(`✅ Intention de paiement créée : ${paymentIntent.id}`);
  console.log(`   Montant : ${(price.unit_amount / 100).toFixed(2)} ${price.currency.toUpperCase()}`);
  console.log(`   Secret client : ${paymentIntent.client_secret}`);

  return {
    clientSecret: paymentIntent.client_secret || '',
    paymentIntentId: paymentIntent.id,
  };
}

/**
 * Confirmer un paiement
 */
async function confirmPayment(paymentIntentId: string): Promise<void> {
  console.log(`\n✔️ Confirmation du paiement...`);

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  console.log(`   Statut : ${paymentIntent.status}`);

  if (paymentIntent.status === 'succeeded') {
    console.log(`✅ Paiement confirmé avec succès !`);
  } else if (paymentIntent.status === 'requires_payment_method') {
    console.log(`⚠️ Le paiement nécessite une méthode de paiement`);
  } else {
    console.log(`❌ Statut du paiement : ${paymentIntent.status}`);
  }
}

/**
 * Lister les produits disponibles
 */
async function listProducts(): Promise<void> {
  console.log(`\n📦 Produits disponibles :`);

  const products = await stripe.products.list({
    limit: 10,
  });

  if (products.data.length === 0) {
    console.log(`   Aucun produit trouvé. Créez d'abord les produits dans le dashboard Stripe.`);
    return;
  }

  for (const product of products.data) {
    console.log(`\n   📌 ${product.name} (${product.id})`);

    const prices = await stripe.prices.list({
      product: product.id,
    });

    for (const price of prices.data) {
      console.log(`      💰 ${(price.unit_amount || 0) / 100} ${price.currency.toUpperCase()} - ${price.id}`);
    }
  }
}

/**
 * Tester le flux de paiement complet
 */
async function testPaymentFlow(config: TestPaymentConfig): Promise<void> {
  try {
    console.log(`\n🚀 Démarrage du test de paiement...`);
    console.log(`   Email : ${config.email}`);
    console.log(`   Description : ${config.description}`);

    // Étape 1 : Créer un client
    const customerId = await createTestCustomer(config.email);

    // Étape 2 : Créer une intention de paiement
    const { clientSecret, paymentIntentId } = await createPaymentIntent(
      config.priceId,
      customerId,
      config.description
    );

    // Étape 3 : Afficher les instructions
    console.log(`\n📋 Instructions de test :`);
    console.log(`   1. Utilisez le client secret pour initialiser le formulaire de paiement`);
    console.log(`   2. Entrez une carte de test (ex: 4242 4242 4242 4242)`);
    console.log(`   3. Complétez le paiement`);
    console.log(`   4. Vérifiez le statut dans le dashboard Stripe`);

    // Étape 4 : Vérifier le statut
    console.log(`\n⏳ Vérification du statut du paiement...`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await confirmPayment(paymentIntentId);

    console.log(`\n✅ Test de paiement terminé !`);
  } catch (error) {
    console.error(`\n❌ Erreur lors du test de paiement :`, error);
    process.exit(1);
  }
}

/**
 * Main
 */
async function main(): Promise<void> {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`  CryptoPulse - Test de Paiement Stripe`);
  console.log(`${'='.repeat(60)}`);

  // Vérifier les clés API
  if (!process.env.STRIPE_SECRET_KEY_CUSTOM) {
    console.error(`❌ Erreur : STRIPE_SECRET_KEY_CUSTOM n'est pas défini`);
    process.exit(1);
  }

  // Lister les produits disponibles
  await listProducts();

  // Tester le flux de paiement
  // Remplacer par votre Price ID réel
  const priceId = process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || 'price_1234567890';

  if (priceId === 'price_1234567890') {
    console.log(`\n⚠️ Attention : Utilisez votre Price ID réel pour tester`);
    console.log(`   Définissez STRIPE_PREMIUM_MONTHLY_PRICE_ID dans .env.local`);
    return;
  }

  await testPaymentFlow({
    priceId,
    email: `test-${Date.now()}@cryptopulse.com`,
    description: 'Test payment for CryptoPulse Premium Monthly',
  });
}

// Exécuter
main().catch(console.error);
