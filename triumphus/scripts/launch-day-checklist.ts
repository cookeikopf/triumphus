#!/usr/bin/env node

/**
 * Launch Day Checklist Script
 * Validates all systems are ready for launch
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CheckResult {
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  critical: boolean;
}

const results: CheckResult[] = [];

function logCheck(result: CheckResult) {
  const icon = result.status === 'pass' ? '✅' : result.status === 'fail' ? '❌' : '⚠️';
  const criticalTag = result.critical ? ' [CRITICAL]' : '';
  console.log(`${icon} ${result.name}${criticalTag}: ${result.message}`);
  results.push(result);
}

async function checkEnvironmentVariables() {
  console.log('\n📋 Checking Environment Variables...\n');

  const requiredVars = [
    { name: 'DATABASE_URL', critical: true },
    { name: 'NEXTAUTH_SECRET', critical: true },
    { name: 'NEXTAUTH_URL', critical: true },
    { name: 'ENCRYPTION_KEY', critical: true },
    { name: 'GOOGLE_API_KEY', critical: false },
    { name: 'STRIPE_SECRET_KEY', critical: true },
    { name: 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', critical: true },
    { name: 'STRIPE_WEBHOOK_SECRET', critical: true },
    { name: 'STRIPE_STARTER_PRICE_ID', critical: true },
    { name: 'STRIPE_PRO_PRICE_ID', critical: true },
  ];

  for (const { name, critical } of requiredVars) {
    const value = process.env[name];
    if (!value || value.includes('[YOUR-') || value.includes('sk_test_...')) {
      logCheck({
        name: `Environment: ${name}`,
        status: 'fail',
        message: critical ? 'Missing or not configured' : 'Not configured (optional)',
        critical,
      });
    } else {
      logCheck({
        name: `Environment: ${name}`,
        status: 'pass',
        message: 'Configured',
        critical: false,
      });
    }
  }

  // Check optional but recommended
  const optionalVars = [
    'NEXT_PUBLIC_POSTHOG_KEY',
    'NEXT_PUBLIC_CRISP_WEBSITE_ID',
    'EMAIL_API_KEY',
  ];

  for (const name of optionalVars) {
    const value = process.env[name];
    if (!value) {
      logCheck({
        name: `Optional: ${name}`,
        status: 'warning',
        message: 'Not configured (recommended for launch)',
        critical: false,
      });
    } else {
      logCheck({
        name: `Optional: ${name}`,
        status: 'pass',
        message: 'Configured',
        critical: false,
      });
    }
  }
}

async function checkDatabaseConnection() {
  console.log('\n🗄️  Checking Database Connection...\n');

  try {
    await prisma.$connect();
    logCheck({
      name: 'Database Connection',
      status: 'pass',
      message: 'Successfully connected to database',
      critical: true,
    });

    // Check if tables exist
    const userCount = await prisma.user.count();
    logCheck({
      name: 'Database Schema',
      status: 'pass',
      message: `Schema is valid (${userCount} users)`,
      critical: true,
    });
  } catch (error) {
    logCheck({
      name: 'Database Connection',
      status: 'fail',
      message: `Failed to connect: ${error}`,
      critical: true,
    });
  }
}

async function checkStripeConfiguration() {
  console.log('\n💳 Checking Stripe Configuration...\n');

  try {
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-09-30.clover',
    });

    // Check if we can connect to Stripe
    const account = await stripe.accounts.retrieve();
    logCheck({
      name: 'Stripe Connection',
      status: 'pass',
      message: `Connected to Stripe (${account.email})`,
      critical: true,
    });

    // Check if products exist
    const starterPriceId = process.env.STRIPE_STARTER_PRICE_ID;
    const proPriceId = process.env.STRIPE_PRO_PRICE_ID;

    if (starterPriceId && starterPriceId !== 'price_starter') {
      try {
        const price = await stripe.prices.retrieve(starterPriceId);
        logCheck({
          name: 'Starter Price',
          status: 'pass',
          message: `Starter price configured ($${(price.unit_amount! / 100).toFixed(2)})`,
          critical: true,
        });
      } catch {
        logCheck({
          name: 'Starter Price',
          status: 'fail',
          message: 'Starter price ID invalid',
          critical: true,
        });
      }
    } else {
      logCheck({
        name: 'Starter Price',
        status: 'fail',
        message: 'Starter price not configured',
        critical: true,
      });
    }

    if (proPriceId && proPriceId !== 'price_pro') {
      try {
        const price = await stripe.prices.retrieve(proPriceId);
        logCheck({
          name: 'Pro Price',
          status: 'pass',
          message: `Pro price configured ($${(price.unit_amount! / 100).toFixed(2)})`,
          critical: true,
        });
      } catch {
        logCheck({
          name: 'Pro Price',
          status: 'fail',
          message: 'Pro price ID invalid',
          critical: true,
        });
      }
    } else {
      logCheck({
        name: 'Pro Price',
        status: 'fail',
        message: 'Pro price not configured',
        critical: true,
      });
    }

    // Check webhook secret
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (webhookSecret && !webhookSecret.startsWith('whsec_')) {
      logCheck({
        name: 'Webhook Secret',
        status: 'warning',
        message: 'Webhook secret format looks incorrect',
        critical: false,
      });
    } else if (!webhookSecret) {
      logCheck({
        name: 'Webhook Secret',
        status: 'fail',
        message: 'Webhook secret not configured',
        critical: true,
      });
    } else {
      logCheck({
        name: 'Webhook Secret',
        status: 'pass',
        message: 'Webhook secret configured',
        critical: true,
      });
    }
  } catch (error) {
    logCheck({
      name: 'Stripe Connection',
      status: 'fail',
      message: `Failed to connect to Stripe: ${error}`,
      critical: true,
    });
  }
}

async function checkAIConfiguration() {
  console.log('\n🤖 Checking AI Configuration...\n');

  const apiKey = process.env.GOOGLE_API_KEY;

  if (!apiKey || apiKey.includes('[YOUR-')) {
    logCheck({
      name: 'Google AI API Key',
      status: 'fail',
      message: 'Google AI API key not configured',
      critical: false,
    });
    return;
  }

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const result = await model.generateContent('Test');
    const response = await result.response;
    const text = response.text();

    if (text) {
      logCheck({
        name: 'Google AI API',
        status: 'pass',
        message: 'AI API is working',
        critical: false,
      });
    }
  } catch (error) {
    logCheck({
      name: 'Google AI API',
      status: 'fail',
      message: `Failed to connect to AI API: ${error}`,
      critical: false,
    });
  }
}

async function checkBuildStatus() {
  console.log('\n🏗️  Checking Build Status...\n');

  // Check if .next folder exists
  const fs = await import('fs');
  const path = await import('path');

  const nextDir = path.resolve(process.cwd(), '.next');
  if (fs.existsSync(nextDir)) {
    logCheck({
      name: 'Production Build',
      status: 'pass',
      message: 'Production build exists',
      critical: false,
    });
  } else {
    logCheck({
      name: 'Production Build',
      status: 'warning',
      message: 'No production build found (run: npm run build)',
      critical: false,
    });
  }
}

async function checkCriticalAPIs() {
  console.log('\n🌐 Checking Critical API Endpoints...\n');

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

  // Note: This would need the server to be running
  logCheck({
    name: 'API Endpoints',
    status: 'warning',
    message: 'Skipping API checks (requires running server)',
    critical: false,
  });
}

function printSummary() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 LAUNCH READINESS SUMMARY');
  console.log('='.repeat(60) + '\n');

  const passed = results.filter((r) => r.status === 'pass').length;
  const failed = results.filter((r) => r.status === 'fail').length;
  const warnings = results.filter((r) => r.status === 'warning').length;
  const criticalFailed = results.filter((r) => r.status === 'fail' && r.critical).length;

  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed} (${criticalFailed} critical)`);
  console.log(`⚠️  Warnings: ${warnings}\n`);

  if (criticalFailed > 0) {
    console.log('🚨 CRITICAL ISSUES FOUND! Cannot launch until these are resolved:\n');
    results
      .filter((r) => r.status === 'fail' && r.critical)
      .forEach((r) => {
        console.log(`   ❌ ${r.name}: ${r.message}`);
      });
    console.log('\n');
    process.exit(1);
  } else if (failed > 0 || warnings > 0) {
    console.log('⚠️  Some issues found. Review before launching:\n');
    results
      .filter((r) => r.status !== 'pass')
      .forEach((r) => {
        const icon = r.status === 'fail' ? '❌' : '⚠️';
        console.log(`   ${icon} ${r.name}: ${r.message}`);
      });
    console.log('\n');
  } else {
    console.log('🎉 ALL CHECKS PASSED! Ready to launch! 🚀\n');
  }

  console.log('='.repeat(60) + '\n');
}

async function main() {
  console.log('\n🚀 TRIUMPHUS LAUNCH DAY CHECKLIST\n');
  console.log('Verifying all systems are ready for launch...\n');

  await checkEnvironmentVariables();
  await checkDatabaseConnection();
  await checkStripeConfiguration();
  await checkAIConfiguration();
  await checkBuildStatus();
  await checkCriticalAPIs();

  printSummary();

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error('Error running checklist:', error);
  process.exit(1);
});
