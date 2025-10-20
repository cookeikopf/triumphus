/**
 * Stripe Payment Tool
 * Handles subscription creation, management, and billing
 */

import { z } from 'zod';
import { stripe, getPricingByTier, getPricingByPriceId } from '../stripe/config';
import { db as prisma } from '../db';
import type { Tool, ToolResult } from './ToolExecutor';
import { ToolCategory } from './ToolExecutor';

// ============================================================================
// SCHEMAS
// ============================================================================

const CreateCheckoutSessionSchema = z.object({
  userId: z.string().uuid(),
  tier: z.enum(['starter', 'pro', 'agency']),
  successUrl: z.string().url(),
  cancelUrl: z.string().url(),
});

const CreatePortalSessionSchema = z.object({
  userId: z.string().uuid(),
  returnUrl: z.string().url(),
});

const CancelSubscriptionSchema = z.object({
  userId: z.string().uuid(),
  immediately: z.boolean().default(false),
});

// ============================================================================
// STRIPE PAYMENT TOOL
// ============================================================================

export const StripePaymentTool: Tool = {
  id: 'stripe_payment',
  name: 'stripe_payment',
  description: 'Manages Stripe subscriptions and payments',
  category: ToolCategory.PAYMENT,
  parameters: [],
  requiresApproval: false,

  validate: (params: any) => ({ valid: true }),

  async execute(action: string, parameters: unknown): Promise<ToolResult> {
    try {
      switch (action) {
        case 'create_checkout_session':
          return await createCheckoutSession(parameters);
        case 'create_portal_session':
          return await createPortalSession(parameters);
        case 'cancel_subscription':
          return await cancelSubscription(parameters);
        case 'get_subscription_status':
          return await getSubscriptionStatus(parameters);
        default:
          throw new Error(`Unknown action: ${action}`);
      }
    } catch (error) {
      console.error('Stripe Payment Tool Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        data: null,
      };
    }
  },
};

// ============================================================================
// ACTIONS
// ============================================================================

/**
 * Create a Stripe Checkout session for subscription
 */
async function createCheckoutSession(params: unknown): Promise<ToolResult> {
  const validated = CreateCheckoutSessionSchema.parse(params);
  const { userId, tier, successUrl, cancelUrl } = validated;

  // Get user
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Get pricing config
  const pricing = getPricingByTier(tier);

  if (!pricing.priceId) {
    throw new Error(`Price ID not configured for tier: ${tier}`);
  }

  // Create or retrieve Stripe customer
  let customerId = user.stripeCustomerId;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name || undefined,
      metadata: {
        userId: user.id,
      },
    });
    customerId = customer.id;

    // Update user with Stripe customer ID
    await prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: customerId },
    });
  }

  // Create checkout session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: pricing.priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId: user.id,
      tier: tier,
    },
    subscription_data: {
      metadata: {
        userId: user.id,
        tier: tier,
      },
    },
  });

  return {
    success: true,
    data: {
      sessionId: session.id,
      url: session.url,
      customerId: customerId,
    },
  };
}

/**
 * Create a Stripe Customer Portal session
 */
async function createPortalSession(params: unknown): Promise<ToolResult> {
  const validated = CreatePortalSessionSchema.parse(params);
  const { userId, returnUrl } = validated;

  // Get user
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || !user.stripeCustomerId) {
    throw new Error('User not found or no Stripe customer ID');
  }

  // Create portal session
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: returnUrl,
  });

  return {
    success: true,
    data: {
      url: session.url,
    },
  };
}

/**
 * Cancel a subscription
 */
async function cancelSubscription(params: unknown): Promise<ToolResult> {
  const validated = CancelSubscriptionSchema.parse(params);
  const { userId, immediately } = validated;

  // Get user
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscriptions: {
        where: {
          status: { in: ['active', 'trialing'] },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 1,
      },
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const activeSubscription = user.subscriptions[0];
  if (!activeSubscription) {
    throw new Error('No active subscription found');
  }

  // Cancel the subscription in Stripe
  const canceledSubscription = await stripe.subscriptions.update(
    activeSubscription.stripeSubscriptionId,
    {
      cancel_at_period_end: !immediately,
      ...(immediately && { cancellation_details: { feedback: 'customer_service' } }),
    }
  );

  // Type assertion for Stripe API version compatibility
  const sub = canceledSubscription as any;

  // Update in database
  await prisma.subscription.update({
    where: { id: activeSubscription.id },
    data: {
      cancelAtPeriodEnd: !immediately,
      status: immediately ? 'canceled' : activeSubscription.status,
      canceledAt: immediately ? new Date() : null,
    },
  });

  // Update user subscription status
  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionStatus: immediately ? 'cancelled' : 'active',
      subscriptionTier: immediately ? 'free' : user.subscriptionTier,
    },
  });

  return {
    success: true,
    data: {
      subscriptionId: sub.id,
      status: sub.status,
      cancelAtPeriodEnd: sub.cancel_at_period_end,
      currentPeriodEnd: sub.current_period_end,
    },
  };
}

/**
 * Get subscription status
 */
async function getSubscriptionStatus(params: unknown): Promise<ToolResult> {
  const { userId } = z.object({ userId: z.string().uuid() }).parse(params);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscriptions: {
        where: {
          status: { in: ['active', 'trialing', 'past_due'] },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 1,
      },
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const subscription = user.subscriptions[0];

  return {
    success: true,
    data: {
      hasActiveSubscription: !!subscription,
      subscription: subscription
        ? {
            id: subscription.id,
            tier: subscription.tier,
            status: subscription.status,
            currentPeriodEnd: subscription.currentPeriodEnd,
            cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
            priceAmount: subscription.priceAmount,
          }
        : null,
      user: {
        subscriptionStatus: user.subscriptionStatus,
        subscriptionTier: user.subscriptionTier,
      },
    },
  };
}
