/**
 * Stripe Configuration
 * Initializes Stripe with server-side credentials
 */

import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable');
}

// Initialize Stripe with the secret key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-09-30.clover',
  typescript: true,
});

// Pricing configuration
export const PRICING = {
  STARTER: {
    tier: 'starter',
    name: 'Starter',
    price: 49,
    priceId: process.env.STRIPE_STARTER_PRICE_ID || '',
    features: [
      '1 landing page',
      '1,000 email subscribers',
      'Basic analytics',
      'Email support',
    ],
    limits: {
      landingPages: 1,
      emailSubscribers: 1000,
      tokensLimit: 200000,
      projectsLimit: 3,
    },
  },
  PRO: {
    tier: 'pro',
    name: 'Pro',
    price: 99,
    priceId: process.env.STRIPE_PRO_PRICE_ID || '',
    features: [
      '5 landing pages',
      '10,000 email subscribers',
      'Advanced analytics',
      'A/B testing',
      'Priority email support',
      'Custom domains',
    ],
    limits: {
      landingPages: 5,
      emailSubscribers: 10000,
      tokensLimit: 500000,
      projectsLimit: 10,
    },
  },
  AGENCY: {
    tier: 'agency',
    name: 'Agency',
    price: 299,
    priceId: process.env.STRIPE_AGENCY_PRICE_ID || '',
    features: [
      'Unlimited landing pages',
      'Unlimited email subscribers',
      'White-label options',
      'Advanced analytics & reporting',
      'A/B testing',
      'Priority phone & email support',
      'Custom domains',
      'API access',
      'Dedicated account manager',
    ],
    limits: {
      landingPages: -1, // Unlimited
      emailSubscribers: -1, // Unlimited
      tokensLimit: 2000000,
      projectsLimit: -1, // Unlimited
    },
  },
} as const;

export type PricingTier = keyof typeof PRICING;

// Helper to get pricing config by tier
export function getPricingByTier(tier: string) {
  const upperTier = tier.toUpperCase() as PricingTier;
  return PRICING[upperTier] || PRICING.STARTER;
}

// Helper to get pricing config by price ID
export function getPricingByPriceId(priceId: string) {
  return Object.values(PRICING).find((p) => p.priceId === priceId) || PRICING.STARTER;
}
