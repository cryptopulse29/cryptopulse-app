/**
 * Payments Router
 * Handles Stripe payment processing
 */

import { publicProcedure, router } from '@/server/_core/trpc';
import { z } from 'zod';

// Initialize Stripe (in production, use your Stripe secret key)
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');

export const paymentsRouter = router({
  /**
   * Create a payment intent for subscription
   */
  createPaymentIntent: publicProcedure
    .input(
      z.object({
        priceId: z.string(),
        userId: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Create or get customer
        const customer = await stripe.customers.create({
          email: input.email,
          metadata: { userId: input.userId },
        });

        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
          amount: 0, // Amount will be determined by the price
          currency: 'usd',
          customer: customer.id,
          payment_method_types: ['card'],
          metadata: {
            userId: input.userId,
            priceId: input.priceId,
          },
        });

        return {
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to create payment intent';
        throw new Error(errorMessage);
      }
    }),

  /**
   * Confirm payment and create subscription
   */
  confirmPayment: publicProcedure
    .input(
      z.object({
        clientSecret: z.string(),
        userId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Retrieve payment intent
        const paymentIntent = await stripe.paymentIntents.retrieve(
          input.clientSecret.split('_secret_')[0]
        );

        if (paymentIntent.status !== 'succeeded') {
          throw new Error('Payment not confirmed');
        }

        // Create subscription
        const subscription = await stripe.subscriptions.create({
          customer: paymentIntent.customer,
          items: [
            {
              price: paymentIntent.metadata.priceId,
            },
          ],
          payment_behavior: 'default_incomplete',
          expand: ['latest_invoice.payment_intent'],
        });

        return {
          subscriptionId: subscription.id,
          status: subscription.status,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to confirm payment';
        throw new Error(errorMessage);
      }
    }),

  /**
   * Cancel subscription
   */
  cancelSubscription: publicProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        // Find subscription for user
        const subscriptions = await stripe.subscriptions.list({
          limit: 1,
          status: 'active',
        });

        if (subscriptions.data.length === 0) {
          throw new Error('No active subscription found');
        }

        // Cancel subscription
        const cancelled = await stripe.subscriptions.del(subscriptions.data[0].id);

        return {
          subscriptionId: cancelled.id,
          status: cancelled.status,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to cancel subscription';
        throw new Error(errorMessage);
      }
    }),

  /**
   * Get subscription status
   */
  getSubscriptionStatus: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input }) => {
      try {
        // Find subscription for user
        const subscriptions = await stripe.subscriptions.list({
          limit: 1,
        });

        if (subscriptions.data.length === 0) {
          return { status: 'none', tier: 'free' };
        }

        const subscription = subscriptions.data[0];

        return {
          status: subscription.status,
          tier: subscription.status === 'active' ? 'premium' : 'free',
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
        };
      } catch (error) {
        console.error('Error fetching subscription status:', error);
        return { status: 'error', tier: 'free' };
      }
    }),

  /**
   * List invoices for user
   */
  getInvoices: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input }) => {
      try {
        const invoices = await stripe.invoices.list({
          limit: 10,
        });

        return invoices.data.map((invoice: any) => ({
          id: invoice.id,
          amount: invoice.amount_paid,
          date: new Date(invoice.created * 1000),
          status: invoice.status,
          pdfUrl: invoice.invoice_pdf,
        }));
      } catch (error) {
        console.error('Error fetching invoices:', error);
        return [];
      }
    }),

  /**
   * Update payment method
   */
  updatePaymentMethod: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        paymentMethodId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Find subscription
        const subscriptions = await stripe.subscriptions.list({
          limit: 1,
          status: 'active',
        });

        if (subscriptions.data.length === 0) {
          throw new Error('No active subscription found');
        }

        // Update payment method
        const updated = await stripe.subscriptions.update(subscriptions.data[0].id, {
          default_payment_method: input.paymentMethodId,
        });

        return {
          subscriptionId: updated.id,
          paymentMethodId: updated.default_payment_method,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update payment method';
        throw new Error(errorMessage);
      }
    }),
});
