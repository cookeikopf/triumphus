#!/usr/bin/env tsx
/**
 * Quick test for Google AI integration (should be fast!)
 * Run with: npx tsx scripts/test-google-ai-quick.ts
 */

import { GoogleGenerativeAI } from '@google/generative-ai'

async function testGoogleAI() {
  console.log('🔍 Testing Google AI Integration...\n')

  const apiKey = process.env.GOOGLE_AI_API_KEY
  if (!apiKey) {
    console.log('❌ GOOGLE_AI_API_KEY not found in environment')
    console.log('💡 Add it to .env.local')
    return
  }

  console.log('✅ API key found')
  console.log(`✅ Provider: Google AI (Gemini)`)
  console.log(`✅ Model: gemini-2.5-flash\n`)

  try {
    console.log('⏱️  Sending test prompt...')
    const startTime = Date.now()

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const result = await model.generateContent('Say "Hello from Google AI!" in exactly those words.')
    const response = await result.response
    const text = response.text()

    const duration = ((Date.now() - startTime) / 1000).toFixed(2)

    console.log(`✅ Response received in ${duration}s`)
    console.log(`📝 Response: "${text.trim()}"\n`)

    console.log('🎉 Google AI is working perfectly!')
    console.log('💡 This is your RECOMMENDED provider for testing\n')

    console.log('Next steps:')
    console.log('  1. Make sure DEFAULT_AI_PROVIDER="google" in .env.local')
    console.log('  2. Run: npm run dev')
    console.log('  3. Visit: http://localhost:3000/start')
    console.log('  4. Start chatting!\n')

  } catch (error) {
    console.log('❌ Google AI test failed')
    console.log('💡 Error:', error)
    console.log('\nTroubleshooting:')
    console.log('  1. Check your API key at: https://aistudio.google.com/app/apikey')
    console.log('  2. Verify you have internet connection')
    console.log('  3. Check if you hit the free tier limit (1,500 req/day)')
  }
}

// Load environment
import('dotenv').then(dotenv => {
  dotenv.config({ path: '.env.local' })
  testGoogleAI()
})
