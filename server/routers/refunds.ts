/**
 * Router pour gérer les remboursements Stripe
 */

import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY_CUSTOM || '', {
  apiVersion: '2026-04-22.dahlia' as any,
});

/**
 * Schéma de validation pour les remboursements
 */
const createRefundSchema = z.object({
  chargeId: z.string().startsWith('ch_'),
  reason: z.enum(['duplicate', 'fraudulent', 'requested_by_customer']),
  amount: z.number().positive().optional(),
});

const cancelSubscriptionSchema = z.object({
  subscriptionId: z.string().startsWith('sub_'),
  reason: z.string().optional(),
});

/**
 * Router pour les remboursements
 */
export const refundsRouter = router({
  /**
   * Créer un remboursement
   */
  createRefund: publicProcedure
    .input(createRefundSchema)
    .mutation(async ({ input }) => {
      try {
        const refund = await stripe.refunds.create({
          charge: input.chargeId,
          reason: input.reason,
          amount: input.amount ? Math.round(input.amount * 100) : undefined,
        });

        return {
          success: true,
          refundId: refund.id,
          status: refund.status,
          amount: (refund.amount || 0) / 100,
          reason: refund.reason,
          createdAt: new Date(refund.created * 1000),
        };
      } catch (error) {
        console.error('Error creating refund:', error);
        throw new Error(
          `Failed to create refund: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Récupérer les remboursements d'une charge
   */
  getRefunds: publicProcedure
    .input(z.object({ chargeId: z.string().startsWith('ch_') }))
    .query(async ({ input }) => {
      try {
        const refunds = await stripe.refunds.list({
          charge: input.chargeId,
        });

        return {
          success: true,
          refunds: refunds.data.map((refund) => ({
            id: refund.id,
            status: refund.status,
            amount: (refund.amount || 0) / 100,
            reason: refund.reason,
            createdAt: new Date(refund.created * 1000),
          })),
        };
      } catch (error) {
        console.error('Error getting refunds:', error);
        throw new Error(
          `Failed to get refunds: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Annuler un abonnement avec remboursement
   */
  cancelSubscriptionWithRefund: publicProcedure
    .input(cancelSubscriptionSchema)
    .mutation(async ({ input }) => {
      try {
        // Récupérer l'abonnement
        const subscription = await stripe.subscriptions.retrieve(input.subscriptionId);

        // Récupérer la dernière facture
        const invoices = await stripe.invoices.list({
          subscription: input.subscriptionId,
          limit: 1,
        });

        const lastInvoice = invoices.data[0];

        // Annuler l'abonnement
        const canceledSubscription = await (stripe.subscriptions as any).del(
          input.subscriptionId
        );

        // Si la dernière facture a été payée, créer un remboursement
        let refund = null;
        if (lastInvoice && (lastInvoice as any).paid && (lastInvoice as any).charge) {
          refund = await stripe.refunds.create({
            charge: (lastInvoice as any).charge as string,
            reason: 'requested_by_customer',
          });
        }

        return {
          success: true,
          subscriptionId: canceledSubscription.id,
          status: canceledSubscription.status,
          refund: refund
            ? {
                id: refund.id,
                status: refund.status,
                amount: (refund.amount || 0) / 100,
              }
            : null,
          message: refund
            ? `Abonnement annulé. Remboursement de $${(refund.amount || 0) / 100} en cours.`
            : 'Abonnement annulé.',
        };
      } catch (error) {
        console.error('Error canceling subscription with refund:', error);
        throw new Error(
          `Failed to cancel subscription: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Récupérer l'historique des paiements d'un client
   */
  getCustomerPaymentHistory: publicProcedure
    .input(z.object({ customerId: z.string().startsWith('cus_') }))
    .query(async ({ input }) => {
      try {
        const invoices = await stripe.invoices.list({
          customer: input.customerId,
          limit: 50,
        });

        return {
          success: true,
          invoices: invoices.data.map((invoice) => ({
            id: invoice.id,
            status: invoice.status,
            amount: (invoice.amount_due || 0) / 100,
            amountPaid: (invoice.amount_paid || 0) / 100,
            paidAt: (invoice as any).paid_at ? new Date((invoice as any).paid_at * 1000) : null,
            dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
            description: invoice.description,
          })),
        };
      } catch (error) {
        console.error('Error getting payment history:', error);
        throw new Error(
          `Failed to get payment history: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),

  /**
   * Récupérer le statut d'un remboursement
   */
  getRefundStatus: publicProcedure
    .input(z.object({ refundId: z.string().startsWith('re_') }))
    .query(async ({ input }) => {
      try {
        const refund = await stripe.refunds.retrieve(input.refundId);

        return {
          success: true,
          refundId: refund.id,
          status: refund.status,
          amount: (refund.amount || 0) / 100,
          reason: refund.reason,
          createdAt: new Date(refund.created * 1000),
          failureReason: refund.failure_reason,
        };
      } catch (error) {
        console.error('Error getting refund status:', error);
        throw new Error(
          `Failed to get refund status: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }),
});
