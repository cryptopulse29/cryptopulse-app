/**
 * Script pour tester la carte Stripe 4242 4242 4242 4242
 * Simule un paiement complet avec confirmation
 */

import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

/**
 * Tester la carte Stripe
 */
async function testStripeCard(): Promise<void> {
  try {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`  Test de Paiement Stripe - Carte 4242 4242 4242 4242`);
    console.log(`${'='.repeat(70)}\n`);

    // Étape 1: Créer un client
    console.log(`📝 Étape 1 : Création d'un client...`);
    const customer = await stripe.customers.create({
      email: `test-payment-${Date.now()}@cryptopulse.com`,
      description: 'Test payment customer',
    });
    console.log(`✅ Client créé : ${customer.id}\n`);

    // Étape 2: Créer une méthode de paiement
    console.log(`📝 Étape 2 : Création d'une méthode de paiement...`);
    const paymentMethod = await stripe.paymentMethods.create({
      type: 'card',
      card: {
        number: '4242424242424242',
        exp_month: 12,
        exp_year: 2025,
        cvc: '123',
      },
    });
    console.log(`✅ Méthode de paiement créée : ${paymentMethod.id}\n`);

    // Étape 3: Attacher la méthode de paiement au client
    console.log(`📝 Étape 3 : Attachement de la méthode de paiement...`);
    await stripe.paymentMethods.attach(paymentMethod.id, {
      customer: customer.id,
    });
    console.log(`✅ Méthode de paiement attachée\n`);

    // Étape 4: Créer une intention de paiement
    console.log(`📝 Étape 4 : Création d'une intention de paiement...`);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: 499, // $4.99 en cents
      currency: 'usd',
      customer: customer.id,
      payment_method: paymentMethod.id,
      off_session: true,
      confirm: true,
      description: 'CryptoPulse Premium Monthly - Test Payment',
    });
    console.log(`✅ Intention de paiement créée : ${paymentIntent.id}`);
    console.log(`   Montant : $${(paymentIntent.amount || 0) / 100}`);
    console.log(`   Devise : ${paymentIntent.currency}`);
    console.log(`   Statut : ${paymentIntent.status}\n`);

    // Étape 5: Vérifier le statut du paiement
    console.log(`📝 Étape 5 : Vérification du statut du paiement...`);
    const finalPaymentIntent = await stripe.paymentIntents.retrieve(paymentIntent.id);

    if (finalPaymentIntent.status === 'succeeded') {
      console.log(`✅ PAIEMENT RÉUSSI !\n`);
      console.log(`📊 Détails du paiement :`);
      console.log(`   ID : ${finalPaymentIntent.id}`);
      console.log(`   Montant : $${(finalPaymentIntent.amount || 0) / 100}`);
      console.log(`   Statut : ${finalPaymentIntent.status}`);
      console.log(`   Client : ${finalPaymentIntent.customer}`);
      console.log(`   Charge : ${(finalPaymentIntent as any).charges?.data?.[0]?.id}\n`);

      console.log(`${'='.repeat(70)}`);
      console.log(`  ✅ TEST RÉUSSI - La carte fonctionne parfaitement !`);
      console.log(`${'='.repeat(70)}\n`);
    } else if (finalPaymentIntent.status === 'requires_payment_method') {
      console.log(`❌ Le paiement nécessite une méthode de paiement supplémentaire\n`);
    } else {
      console.log(`⚠️ Statut du paiement : ${finalPaymentIntent.status}\n`);
    }
  } catch (error) {
    console.error(`\n❌ Erreur lors du test de paiement :`);
    if (error instanceof Stripe.errors.StripeError) {
      console.error(`   Code : ${error.code}`);
      console.error(`   Message : ${error.message}`);
      console.error(`   Param : ${error.param}`);
    } else {
      console.error(`   ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    console.log();
  }
}

// Exécuter
testStripeCard().catch(console.error);
