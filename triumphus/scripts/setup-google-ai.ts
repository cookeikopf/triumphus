/**
 * Quick setup script to enable Google AI for testing
 * Run with: npx tsx scripts/setup-google-ai.ts
 */

import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function setupGoogleAI() {
  try {
    console.log('🚀 Setting up Google AI for testing...\n')

    // Get the first user (or create a test user)
    let user = await db.user.findFirst({
      orderBy: { createdAt: 'asc' },
    })

    if (!user) {
      console.log('No users found. Creating a test user...')
      user = await db.user.create({
        data: {
          email: 'test@triumphus.dev',
          name: 'Test User',
          password: 'hashed_password_placeholder', // You'd hash this properly in production
          apiProvider: 'google',
          useOwnApiKey: false,
          platformTokensLimit: 1000000, // 1M tokens for testing
        },
      })
      console.log('✅ Test user created:', user.email)
    } else {
      console.log('📝 Found user:', user.email)

      // Update user to use Google AI
      user = await db.user.update({
        where: { id: user.id },
        data: {
          apiProvider: 'google',
          useOwnApiKey: false, // Use platform key
        },
      })
      console.log('✅ Updated user to use Google AI')
    }

    console.log('\n📊 User Configuration:')
    console.log('   Email:', user.email)
    console.log('   API Provider:', user.apiProvider)
    console.log('   Using Own Key:', user.useOwnApiKey)
    console.log('   Token Limit:', user.platformTokensLimit.toLocaleString())
    console.log('   Tokens Used:', user.platformTokensUsed.toLocaleString())

    // Check if Google API key is set
    if (!process.env.GOOGLE_AI_API_KEY) {
      console.log('\n⚠️  WARNING: GOOGLE_AI_API_KEY not found in environment!')
      console.log('   Please add your Google AI Studio API key to .env.local')
      console.log('   Get your key at: https://aistudio.google.com/app/apikey')
    } else {
      console.log('\n✅ GOOGLE_AI_API_KEY is configured')
    }

    console.log('\n🎉 Setup complete! You can now test Google Gemini API.')
    console.log('\nNext steps:')
    console.log('   1. Make sure GOOGLE_AI_API_KEY is set in .env.local')
    console.log('   2. Restart your dev server: npm start')
    console.log('   3. Test the API: http://localhost:3000/api/test-ai')
    console.log('   4. Use the app normally - agents will use Google Gemini!')

  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  } finally {
    await db.$disconnect()
  }
}

setupGoogleAI()
