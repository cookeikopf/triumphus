#!/usr/bin/env node

/**
 * Launch Day Monitoring Dashboard
 * Real-time monitoring of key metrics during launch
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface LaunchMetrics {
  timestamp: Date;
  totalUsers: number;
  newUsersToday: number;
  totalProjects: number;
  newProjectsToday: number;
  totalSubscriptions: number;
  newSubscriptionsToday: number;
  mrr: number;
  conversionRate: number;
}

async function getMetrics(): Promise<LaunchMetrics> {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Total users
  const totalUsers = await prisma.user.count();

  // New users today
  const newUsersToday = await prisma.user.count({
    where: {
      createdAt: {
        gte: startOfDay,
      },
    },
  });

  // Total projects
  const totalProjects = await prisma.project.count();

  // New projects today
  const newProjectsToday = await prisma.project.count({
    where: {
      createdAt: {
        gte: startOfDay,
      },
    },
  });

  // Subscriptions
  const totalSubscriptions = await prisma.subscription.count({
    where: {
      status: 'active',
    },
  });

  const newSubscriptionsToday = await prisma.subscription.count({
    where: {
      status: 'active',
      createdAt: {
        gte: startOfDay,
      },
    },
  });

  // Calculate MRR
  const activeSubscriptions = await prisma.subscription.findMany({
    where: {
      status: 'active',
    },
    select: {
      tier: true,
    },
  });

  const mrr = activeSubscriptions.reduce((total, sub) => {
    const prices: Record<string, number> = {
      starter: 49,
      pro: 99,
      agency: 299,
    };
    return total + (prices[sub.tier] || 0);
  }, 0);

  // Conversion rate (subscriptions / users)
  const conversionRate = totalUsers > 0 ? (totalSubscriptions / totalUsers) * 100 : 0;

  return {
    timestamp: now,
    totalUsers,
    newUsersToday,
    totalProjects,
    newProjectsToday,
    totalSubscriptions,
    newSubscriptionsToday,
    mrr,
    conversionRate,
  };
}

function clearScreen() {
  console.clear();
}

function printMetrics(metrics: LaunchMetrics) {
  clearScreen();

  console.log('\n🚀 TRIUMPHUS LAUNCH DAY DASHBOARD');
  console.log('='.repeat(60));
  console.log(`Updated: ${metrics.timestamp.toLocaleTimeString()}\n`);

  // Users
  console.log('👥 USERS');
  console.log(`   Total Users: ${metrics.totalUsers}`);
  console.log(`   New Today:   ${metrics.newUsersToday} (+${metrics.newUsersToday})\n`);

  // Projects
  console.log('📦 PROJECTS (Landing Pages)');
  console.log(`   Total Projects: ${metrics.totalProjects}`);
  console.log(`   New Today:      ${metrics.newProjectsToday} (+${metrics.newProjectsToday})\n`);

  // Subscriptions
  console.log('💰 SUBSCRIPTIONS');
  console.log(`   Active Subs:    ${metrics.totalSubscriptions}`);
  console.log(`   New Today:      ${metrics.newSubscriptionsToday} (+${metrics.newSubscriptionsToday})`);
  console.log(`   MRR:            $${metrics.mrr.toFixed(2)}`);
  console.log(`   Conversion:     ${metrics.conversionRate.toFixed(2)}%\n`);

  // Goals (from ROADMAP.md Day 5)
  console.log('🎯 DAY 5 GOALS');
  const payingCustomers = metrics.totalSubscriptions;
  const landingPages = metrics.totalProjects;

  console.log(`   Paying Customers:  ${payingCustomers}/10 ${payingCustomers >= 10 ? '✅' : ''}`);
  console.log(`   Landing Pages:     ${landingPages}/100 ${landingPages >= 100 ? '✅' : ''}`);
  console.log(`   (Email stats coming soon)\n`);

  // Hourly rate
  const hoursRunning = (new Date().getHours() - 8); // Assume launch at 8am
  if (hoursRunning > 0) {
    const subsPerHour = (metrics.newSubscriptionsToday / hoursRunning).toFixed(2);
    console.log('📈 VELOCITY');
    console.log(`   Subs/Hour:      ${subsPerHour}`);
    console.log(`   Projects/Hour:  ${(metrics.newProjectsToday / hoursRunning).toFixed(2)}\n`);
  }

  console.log('='.repeat(60));
  console.log('Refreshing every 30 seconds... (Press Ctrl+C to exit)\n');
}

async function main() {
  console.log('Starting launch day monitor...\n');

  // Initial metrics
  const metrics = await getMetrics();
  printMetrics(metrics);

  // Refresh every 30 seconds
  setInterval(async () => {
    try {
      const newMetrics = await getMetrics();
      printMetrics(newMetrics);
    } catch (error) {
      console.error('Error fetching metrics:', error);
    }
  }, 30000); // 30 seconds
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\nShutting down monitor...');
  await prisma.$disconnect();
  process.exit(0);
});

main().catch((error) => {
  console.error('Error starting monitor:', error);
  process.exit(1);
});
