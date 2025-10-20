/**
 * Setup Stripe Products and Prices
 * Run this script to create products and prices in your Stripe account
 *
 * Usage: npx tsx scripts/setup-stripe-products.ts
 */

import { stripe, PRICING } from '../lib/stripe/config';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function setupStripeProducts() {
  console.log('🚀 Setting up Stripe products and prices...\n');

  try {
    // Create Starter Plan
    console.log('Creating Starter plan...');
    const starterProduct = await stripe.products.create({
      name: PRICING.STARTER.name,
      description: `${PRICING.STARTER.features.join(', ')}`,
      metadata: {
        tier: PRICING.STARTER.tier,
        landingPages: PRICING.STARTER.limits.landingPages.toString(),
        emailSubscribers: PRICING.STARTER.limits.emailSubscribers.toString(),
      },
    });

    const starterPrice = await stripe.prices.create({
      product: starterProduct.id,
      unit_amount: PRICING.STARTER.price * 100, // Convert to cents
      currency: 'usd',
      recurring: {
        interval: 'month',
      },
      metadata: {
        tier: PRICING.STARTER.tier,
      },
    });

    console.log(`✅ Starter Product ID: ${starterProduct.id}`);
    console.log(`✅ Starter Price ID: ${starterPrice.id}\n`);

    // Create Pro Plan
    console.log('Creating Pro plan...');
    const proProduct = await stripe.products.create({
      name: PRICING.PRO.name,
      description: `${PRICING.PRO.features.join(', ')}`,
      metadata: {
        tier: PRICING.PRO.tier,
        landingPages: PRICING.PRO.limits.landingPages.toString(),
        emailSubscribers: PRICING.PRO.limits.emailSubscribers.toString(),
      },
    });

    const proPrice = await stripe.prices.create({
      product: proProduct.id,
      unit_amount: PRICING.PRO.price * 100,
      currency: 'usd',
      recurring: {
        interval: 'month',
      },
      metadata: {
        tier: PRICING.PRO.tier,
      },
    });

    console.log(`✅ Pro Product ID: ${proProduct.id}`);
    console.log(`✅ Pro Price ID: ${proPrice.id}\n`);

    // Create Agency Plan
    console.log('Creating Agency plan...');
    const agencyProduct = await stripe.products.create({
      name: PRICING.AGENCY.name,
      description: `${PRICING.AGENCY.features.join(', ')}`,
      metadata: {
        tier: PRICING.AGENCY.tier,
        landingPages: 'unlimited',
        emailSubscribers: 'unlimited',
      },
    });

    const agencyPrice = await stripe.prices.create({
      product: agencyProduct.id,
      unit_amount: PRICING.AGENCY.price * 100,
      currency: 'usd',
      recurring: {
        interval: 'month',
      },
      metadata: {
        tier: PRICING.AGENCY.tier,
      },
    });

    console.log(`✅ Agency Product ID: ${agencyProduct.id}`);
    console.log(`✅ Agency Price ID: ${agencyPrice.id}\n`);

    // Print summary
    console.log('📋 Summary - Add these to your .env.local file:\n');
    console.log(`STRIPE_STARTER_PRICE_ID="${starterPrice.id}"`);
    console.log(`STRIPE_PRO_PRICE_ID="${proPrice.id}"`);
    console.log(`STRIPE_AGENCY_PRICE_ID="${agencyPrice.id}"\n`);

    console.log('✅ All products and prices created successfully!');
    console.log('🔗 View in Stripe Dashboard: https://dashboard.stripe.com/products\n');
  } catch (error) {
    console.error('❌ Error setting up Stripe products:', error);
    process.exit(1);
  }
}

setupStripeProducts();
