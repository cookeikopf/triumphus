/**
 * Setup Test User for E2E Tests
 *
 * Creates a test user in the database for Playwright E2E testing
 * Usage: npx tsx scripts/setup-test-user.ts
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const TEST_USER_EMAIL = 'test@triumphus.com';
const TEST_USER_PASSWORD = 'test123456';
const TEST_USER_NAME = 'Test User';

async function main() {
  console.log('🔧 Setting up test user for E2E tests...\n');

  try {
    // Check if test user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: TEST_USER_EMAIL },
    });

    if (existingUser) {
      console.log('✅ Test user already exists:');
      console.log(`   Email: ${TEST_USER_EMAIL}`);
      console.log(`   ID: ${existingUser.id}`);
      console.log(`   Name: ${existingUser.name}`);
      console.log('\n💡 To use in tests, add to your .env.local:');
      console.log(`TEST_USER_EMAIL="${TEST_USER_EMAIL}"`);
      console.log(`TEST_USER_PASSWORD="${TEST_USER_PASSWORD}"`);
      return;
    }

    // Hash the password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(TEST_USER_PASSWORD, 10);

    // Create the test user
    console.log('👤 Creating test user...');
    const testUser = await prisma.user.create({
      data: {
        email: TEST_USER_EMAIL,
        password: hashedPassword,
        name: TEST_USER_NAME,
        subscriptionStatus: 'active',
        subscriptionTier: 'pro', // Give pro tier for full feature testing
        projectsLimit: 10,
        platformTokensLimit: 500000, // Higher limit for testing
      },
    });

    console.log('\n✅ Test user created successfully!');
    console.log(`   Email: ${testUser.email}`);
    console.log(`   ID: ${testUser.id}`);
    console.log(`   Name: ${testUser.name}`);
    console.log(`   Tier: ${testUser.subscriptionTier}`);
    console.log('\n💡 Add these to your .env.local:');
    console.log(`TEST_USER_EMAIL="${TEST_USER_EMAIL}"`);
    console.log(`TEST_USER_PASSWORD="${TEST_USER_PASSWORD}"`);
    console.log('\n🧪 Run tests with:');
    console.log('   npm run e2e');

  } catch (error) {
    console.error('❌ Error setting up test user:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
