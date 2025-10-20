/**
 * Stripe Webhook Handler
 * Handles subscription lifecycle events from Stripe
 */

import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { stripe, getPricingByPriceId } from '@/lib/stripe/config';
import { db as prisma } from '@/lib/db';
import Stripe from 'stripe';

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error('Missing STRIPE_WEBHOOK_SECRET');
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  console.log(`[Stripe Webhook] Event type: ${event.type}`);

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.paid':
        await handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// ============================================================================
// WEBHOOK HANDLERS
// ============================================================================

/**
 * Handle checkout session completed
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;

  if (!userId) {
    console.error('No userId in checkout session metadata');
    return;
  }

  console.log(`[Webhook] Checkout completed for user: ${userId}`);

  // Update user with Stripe customer ID if not already set
  if (session.customer) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        stripeCustomerId: session.customer as string,
      },
    });
  }

  // The subscription will be created in the subscription.created event
}

/**
 * Handle subscription created
 */
async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;
  const tier = subscription.metadata?.tier || 'starter';

  if (!userId) {
    console.error('No userId in subscription metadata');
    return;
  }

  console.log(`[Webhook] Subscription created for user: ${userId}, tier: ${tier}`);

  const priceId = subscription.items.data[0]?.price.id;
  const pricing = getPricingByPriceId(priceId);

  // Type assertion for Stripe API version compatibility
  const sub = subscription as any;

  // Create subscription record
  await prisma.subscription.create({
    data: {
      userId,
      stripeSubscriptionId: subscription.id,
      stripeCustomerId: subscription.customer as string,
      stripePriceId: priceId,
      stripeProductId: subscription.items.data[0]?.price.product as string,
      status: subscription.status,
      tier: pricing.tier,
      priceAmount: subscription.items.data[0]?.price.unit_amount || 0,
      priceCurrency: subscription.currency,
      interval: subscription.items.data[0]?.price.recurring?.interval || 'month',
      currentPeriodStart: new Date(sub.current_period_start * 1000),
      currentPeriodEnd: new Date(sub.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      trialStart: subscription.trial_start ? new Date(subscription.trial_start * 1000) : null,
      trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
    },
  });

  // Update user subscription status
  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionStatus: subscription.status,
      subscriptionTier: pricing.tier,
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(sub.current_period_end * 1000),
      projectsLimit: pricing.limits.projectsLimit > 0 ? pricing.limits.projectsLimit : 999,
      platformTokensLimit: pricing.limits.tokensLimit,
    },
  });
}

/**
 * Handle subscription updated
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log(`[Webhook] Subscription updated: ${subscription.id}`);

  const priceId = subscription.items.data[0]?.price.id;
  const pricing = getPricingByPriceId(priceId);

  // Type assertion for Stripe API version compatibility
  const sub = subscription as any;

  // Update subscription record
  const existingSubscription = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!existingSubscription) {
    console.error('Subscription not found in database:', subscription.id);
    return;
  }

  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: subscription.status,
      stripePriceId: priceId,
      tier: pricing.tier,
      priceAmount: subscription.items.data[0]?.price.unit_amount || 0,
      currentPeriodStart: new Date(sub.current_period_start * 1000),
      currentPeriodEnd: new Date(sub.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      canceledAt: subscription.canceled_at ? new Date(subscription.canceled_at * 1000) : null,
    },
  });

  // Update user subscription status
  await prisma.user.update({
    where: { id: existingSubscription.userId },
    data: {
      subscriptionStatus: subscription.status,
      subscriptionTier: pricing.tier,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(sub.current_period_end * 1000),
      projectsLimit: pricing.limits.projectsLimit > 0 ? pricing.limits.projectsLimit : 999,
      platformTokensLimit: pricing.limits.tokensLimit,
    },
  });
}

/**
 * Handle subscription deleted
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log(`[Webhook] Subscription deleted: ${subscription.id}`);

  const existingSubscription = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!existingSubscription) {
    console.error('Subscription not found in database:', subscription.id);
    return;
  }

  // Update subscription record
  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: 'canceled',
      canceledAt: new Date(),
    },
  });

  // Downgrade user to free tier
  await prisma.user.update({
    where: { id: existingSubscription.userId },
    data: {
      subscriptionStatus: 'cancelled',
      subscriptionTier: 'free',
      stripeSubscriptionId: null,
      stripePriceId: null,
      projectsLimit: 5,
      platformTokensLimit: 100000,
    },
  });
}

/**
 * Handle invoice paid
 */
async function handleInvoicePaid(invoice: Stripe.Invoice) {
  console.log(`[Webhook] Invoice paid: ${invoice.id}`);

  // Type assertion for Stripe API version compatibility
  const inv = invoice as any;

  // Record payment
  if (inv.subscription && invoice.customer_email) {
    const subscription = await prisma.subscription.findUnique({
      where: { stripeSubscriptionId: inv.subscription as string },
    });

    if (subscription) {
      await prisma.payment.create({
        data: {
          userId: subscription.userId,
          userEmail: invoice.customer_email,
          stripePaymentIntentId: inv.payment_intent as string,
          stripeCustomerId: invoice.customer as string,
          stripeInvoiceId: invoice.id,
          amount: invoice.amount_paid,
          currency: invoice.currency,
          status: 'succeeded',
          description: invoice.description || 'Subscription payment',
          invoiceUrl: invoice.hosted_invoice_url || undefined,
          receiptUrl: invoice.invoice_pdf || undefined,
        },
      });
    }
  }
}

/**
 * Handle invoice payment failed
 */
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  console.log(`[Webhook] Invoice payment failed: ${invoice.id}`);

  // Type assertion for Stripe API version compatibility
  const inv = invoice as any;

  if (inv.subscription) {
    const subscription = await prisma.subscription.findUnique({
      where: { stripeSubscriptionId: inv.subscription as string },
    });

    if (subscription) {
      // Update user status to past_due
      await prisma.user.update({
        where: { id: subscription.userId },
        data: {
          subscriptionStatus: 'past_due',
        },
      });

      // TODO: Send email notification to user about failed payment
      console.log(`Payment failed for user: ${subscription.userId}`);
    }
  }
}
