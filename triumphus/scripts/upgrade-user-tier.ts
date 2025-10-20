/**
 * Upgrade User Subscription Tier
 * Manually upgrades a user's subscription tier for testing
 *
 * Usage: npx tsx scripts/upgrade-user-tier.ts EMAIL TIER
 * Example: npx tsx scripts/upgrade-user-tier.ts test@example.com professional
 */

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const VALID_TIERS = ['free', 'starter', 'professional', 'agency'] as const
type SubscriptionTier = typeof VALID_TIERS[number]

async function upgradeUserTier(email: string, tier: SubscriptionTier) {
  console.log('\n🔧 User Tier Upgrade Tool\n')
  console.log('=' .repeat(60))

  // Validate tier
  if (!VALID_TIERS.includes(tier)) {
    console.error('❌ Invalid tier. Must be one of:', VALID_TIERS.join(', '))
    process.exit(1)
  }

  console.log(`Email: ${email}`)
  console.log(`Target Tier: ${tier.toUpperCase()}`)
  console.log('=' .repeat(60))
  console.log('')

  try {
    // Find user
    console.log('🔍 Looking for user...')
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        subscriptionTier: true,
        subscriptionStatus: true,
        createdAt: true,
      },
    })

    if (!user) {
      console.error(`❌ User not found: ${email}`)
      console.log('')
      console.log('💡 Tip: Create an account first at http://localhost:3001')
      console.log('')
      process.exit(1)
    }

    console.log('✅ User found!')
    console.log('')
    console.log('Current User Info:')
    console.log(`  Name: ${user.name || '(not set)'}`)
    console.log(`  Email: ${user.email}`)
    console.log(`  Current Tier: ${user.subscriptionTier.toUpperCase()}`)
    console.log(`  Status: ${user.subscriptionStatus}`)
    console.log(`  Created: ${user.createdAt.toLocaleDateString()}`)
    console.log('')

    // Check if already at target tier
    if (user.subscriptionTier === tier) {
      console.log(`ℹ️  User is already on ${tier.toUpperCase()} tier`)
      console.log('')
      await showTierInfo(tier)
      process.exit(0)
    }

    // Upgrade user
    console.log(`🚀 Upgrading from ${user.subscriptionTier.toUpperCase()} to ${tier.toUpperCase()}...`)

    const updated = await prisma.user.update({
      where: { email },
      data: {
        subscriptionTier: tier,
        subscriptionStatus: tier === 'free' ? 'trial' : 'active',
        updatedAt: new Date(),
      },
    })

    console.log('✅ Upgrade successful!')
    console.log('')
    console.log('Updated User Info:')
    console.log(`  Tier: ${updated.subscriptionTier.toUpperCase()}`)
    console.log(`  Status: ${updated.subscriptionStatus}`)
    console.log('')

    await showTierInfo(tier)

    console.log('🎉 All done! You can now test with this account.')
    console.log('')
    console.log('Next Steps:')
    console.log('1. Go to http://localhost:3001')
    console.log('2. Sign in with this account')
    console.log('3. Test code execution features')
    console.log('')

  } catch (error) {
    console.error('❌ Error upgrading user:')
    console.error(error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

async function showTierInfo(tier: SubscriptionTier) {
  const tierInfo = {
    free: {
      executions: 0,
      languages: 0,
      maxTime: 0,
      memory: 0,
      features: ['Browse features', 'View documentation'],
    },
    starter: {
      executions: 20,
      languages: 5,
      maxTime: 5,
      memory: 128,
      features: ['20 code executions/month', '5 programming languages', 'Basic projects'],
    },
    professional: {
      executions: 100,
      languages: 14,
      maxTime: 10,
      memory: 256,
      features: ['100 code executions/month', '14 programming languages', 'Advanced projects', 'Priority support'],
    },
    agency: {
      executions: 1000,
      languages: 60,
      maxTime: 30,
      memory: 512,
      features: ['1000 code executions/month', 'All 60+ languages', 'Unlimited projects', 'Team features', 'Premium support'],
    },
  }

  const info = tierInfo[tier]

  console.log(`📊 ${tier.toUpperCase()} Tier Features:`)
  console.log('')
  console.log(`  Code Executions: ${info.executions}/month`)
  console.log(`  Languages: ${info.languages}${info.languages === 60 ? '+' : ''}`)
  console.log(`  Max Execution Time: ${info.maxTime}s`)
  console.log(`  Memory Limit: ${info.memory}MB`)
  console.log('')
  console.log('  Features:')
  info.features.forEach(f => console.log(`    • ${f}`))
  console.log('')
}

// CLI execution
const args = process.argv.slice(2)

if (args.length !== 2) {
  console.log('')
  console.log('Usage: npx tsx scripts/upgrade-user-tier.ts EMAIL TIER')
  console.log('')
  console.log('Examples:')
  console.log('  npx tsx scripts/upgrade-user-tier.ts test@example.com professional')
  console.log('  npx tsx scripts/upgrade-user-tier.ts user@domain.com starter')
  console.log('')
  console.log('Valid tiers: free, starter, professional, agency')
  console.log('')
  process.exit(1)
}

const [email, tier] = args

upgradeUserTier(email, tier as SubscriptionTier)
  .catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  })
