/**
 * Script de test complet pour valider la configuration Stripe
 * Teste tous les aspects de l'intégration Stripe
 */

import Stripe from 'stripe';
import * as fs from 'fs';
import * as path from 'path';

// Initialiser Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL';
  message: string;
  details?: string;
}

const results: TestResult[] = [];

/**
 * Test 1: Vérifier les clés API
 */
async function testApiKeys(): Promise<void> {
  try {
    const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY;
    const secretKey = process.env.STRIPE_SECRET_KEY_CUSTOM;

    if (!publishableKey || !secretKey) {
      results.push({
        name: 'API Keys Configuration',
        status: 'FAIL',
        message: 'Les clés API Stripe ne sont pas configurées',
      });
      return;
    }

    if (!publishableKey.startsWith('pk_test_') || !secretKey.startsWith('sk_test_')) {
      results.push({
        name: 'API Keys Configuration',
        status: 'FAIL',
        message: 'Les clés API ne sont pas en mode TEST',
      });
      return;
    }

    results.push({
      name: 'API Keys Configuration',
      status: 'PASS',
      message: 'Les clés API Stripe sont correctement configurées',
      details: `Publishable Key: ${publishableKey.substring(0, 20)}...`,
    });
  } catch (error) {
    results.push({
      name: 'API Keys Configuration',
      status: 'FAIL',
      message: `Erreur : ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  }
}

/**
 * Test 2: Vérifier les Price IDs
 */
async function testPriceIds(): Promise<void> {
  try {
    const monthlyPriceId = process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID;
    const annualPriceId = process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID;

    if (!monthlyPriceId || !annualPriceId) {
      results.push({
        name: 'Price IDs Configuration',
        status: 'FAIL',
        message: 'Les Price IDs ne sont pas configurés',
      });
      return;
    }

    // Vérifier les Price IDs auprès de Stripe
    const monthlyPrice = await stripe.prices.retrieve(monthlyPriceId);
    const annualPrice = await stripe.prices.retrieve(annualPriceId);

    if (monthlyPrice.unit_amount !== 499 || annualPrice.unit_amount !== 3999) {
      results.push({
        name: 'Price IDs Configuration',
        status: 'FAIL',
        message: 'Les montants des prix ne correspondent pas',
        details: `Monthly: ${monthlyPrice.unit_amount}, Annual: ${annualPrice.unit_amount}`,
      });
      return;
    }

    results.push({
      name: 'Price IDs Configuration',
      status: 'PASS',
      message: 'Les Price IDs sont correctement configurés',
      details: `Monthly: $${(monthlyPrice.unit_amount || 0) / 100}, Annual: $${(annualPrice.unit_amount || 0) / 100}`,
    });
  } catch (error) {
    results.push({
      name: 'Price IDs Configuration',
      status: 'FAIL',
      message: `Erreur lors de la vérification des Price IDs : ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  }
}

/**
 * Test 3: Vérifier le Webhook Secret
 */
async function testWebhookSecret(): Promise<void> {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      results.push({
        name: 'Webhook Secret Configuration',
        status: 'FAIL',
        message: 'Le Webhook Secret n\'est pas configuré',
      });
      return;
    }

    if (!webhookSecret.startsWith('whsec_')) {
      results.push({
        name: 'Webhook Secret Configuration',
        status: 'FAIL',
        message: 'Le Webhook Secret n\'a pas le bon format',
      });
      return;
    }

    results.push({
      name: 'Webhook Secret Configuration',
      status: 'PASS',
      message: 'Le Webhook Secret est correctement configuré',
      details: `Secret: ${webhookSecret.substring(0, 20)}...`,
    });
  } catch (error) {
    results.push({
      name: 'Webhook Secret Configuration',
      status: 'FAIL',
      message: `Erreur : ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  }
}

/**
 * Test 4: Créer un client de test
 */
async function testCreateCustomer(): Promise<string> {
  try {
    const customer = await stripe.customers.create({
      email: `test-${Date.now()}@cryptopulse.com`,
      description: 'Test customer for CryptoPulse',
    });

    results.push({
      name: 'Create Test Customer',
      status: 'PASS',
      message: 'Un client de test a été créé avec succès',
      details: `Customer ID: ${customer.id}`,
    });

    return customer.id;
  } catch (error) {
    results.push({
      name: 'Create Test Customer',
      status: 'FAIL',
      message: `Erreur lors de la création du client : ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
    return '';
  }
}

/**
 * Test 5: Créer une intention de paiement
 */
async function testCreatePaymentIntent(customerId: string): Promise<void> {
  try {
    if (!customerId) {
      results.push({
        name: 'Create Payment Intent',
        status: 'FAIL',
        message: 'Impossible de créer une intention de paiement sans client',
      });
      return;
    }

    const monthlyPriceId = process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID;
    if (!monthlyPriceId) {
      results.push({
        name: 'Create Payment Intent',
        status: 'FAIL',
        message: 'Le Price ID Monthly n\'est pas configuré',
      });
      return;
    }

    const price = await stripe.prices.retrieve(monthlyPriceId);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: price.unit_amount || 499,
      currency: price.currency,
      customer: customerId,
      description: 'Test payment for CryptoPulse Premium Monthly',
    });

    results.push({
      name: 'Create Payment Intent',
      status: 'PASS',
      message: 'Une intention de paiement a été créée avec succès',
      details: `Payment Intent ID: ${paymentIntent.id}, Status: ${paymentIntent.status}`,
    });
  } catch (error) {
    results.push({
      name: 'Create Payment Intent',
      status: 'FAIL',
      message: `Erreur lors de la création de l'intention de paiement : ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  }
}

/**
 * Test 6: Vérifier les webhooks
 */
async function testWebhooks(): Promise<void> {
  try {
    const endpoints = await stripe.webhookEndpoints.list({ limit: 10 });

    if (endpoints.data.length === 0) {
      results.push({
        name: 'Webhook Endpoints',
        status: 'FAIL',
        message: 'Aucun endpoint webhook n\'est configuré',
      });
      return;
    }

    results.push({
      name: 'Webhook Endpoints',
      status: 'PASS',
      message: `${endpoints.data.length} endpoint(s) webhook trouvé(s)`,
      details: endpoints.data.map((ep) => `${ep.url} (${ep.status})`).join(', '),
    });
  } catch (error) {
    results.push({
      name: 'Webhook Endpoints',
      status: 'FAIL',
      message: `Erreur lors de la vérification des webhooks : ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  }
}

/**
 * Afficher les résultats
 */
function printResults(): void {
  console.log(`\n${'='.repeat(70)}`);
  console.log(`  CryptoPulse - Test Complet de Configuration Stripe`);
  console.log(`${'='.repeat(70)}\n`);

  let passCount = 0;
  let failCount = 0;

  for (const result of results) {
    const icon = result.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} ${result.name}`);
    console.log(`   ${result.message}`);
    if (result.details) {
      console.log(`   ${result.details}`);
    }
    console.log();

    if (result.status === 'PASS') {
      passCount++;
    } else {
      failCount++;
    }
  }

  console.log(`${'='.repeat(70)}`);
  console.log(`  Résultats : ${passCount} réussi(s), ${failCount} échoué(s)`);
  console.log(`${'='.repeat(70)}\n`);

  if (failCount === 0) {
    console.log(`✅ Tous les tests sont passés ! Stripe est correctement configuré.`);
    console.log(`\n📋 Prochaines étapes :`);
    console.log(`   1. Tester les paiements avec une carte de test`);
    console.log(`   2. Vérifier que les webhooks reçoivent les événements`);
    console.log(`   3. Passer en mode PRODUCTION\n`);
  } else {
    console.log(`❌ Certains tests ont échoué. Veuillez vérifier la configuration.\n`);
  }
}

/**
 * Main
 */
async function main(): Promise<void> {
  try {
    console.log(`\n⏳ Exécution des tests...\n`);

    // Exécuter les tests
    await testApiKeys();
    await testPriceIds();
    await testWebhookSecret();
    const customerId = await testCreateCustomer();
    await testCreatePaymentIntent(customerId);
    await testWebhooks();

    // Afficher les résultats
    printResults();
  } catch (error) {
    console.error(`\n❌ Erreur critique :`, error);
    process.exit(1);
  }
}

// Exécuter
main().catch(console.error);
