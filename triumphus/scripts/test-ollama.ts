/**
 * Test script to verify Ollama integration
 * Run with: npx tsx scripts/test-ollama.ts
 */

async function testOllama() {
  const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'

  console.log('🔍 Testing Ollama Integration...\n')

  // Test 1: Check if Ollama is running
  console.log('1️⃣ Checking if Ollama is running...')
  try {
    const response = await fetch(`${ollamaUrl}/api/tags`)
    if (response.ok) {
      const data = await response.json()
      console.log('   ✅ Ollama is running!')
      console.log(`   📦 Available models: ${data.models?.length || 0}`)
      if (data.models && data.models.length > 0) {
        data.models.forEach((model: any) => {
          console.log(`      - ${model.name} (${Math.round(model.size / 1024 / 1024 / 1024 * 10) / 10}GB)`)
        })
      }
    } else {
      console.log('   ❌ Ollama is not responding correctly')
      console.log('   💡 Make sure Ollama is installed and running')
      return
    }
  } catch (error) {
    console.log('   ❌ Could not connect to Ollama')
    console.log('   💡 Install Ollama: winget install Ollama.Ollama')
    return
  }

  console.log('')

  // Test 2: Check required models
  console.log('2️⃣ Checking required models...')
  const requiredModels = [
    { name: 'phi3.5:latest', purpose: 'Fast responses (Marketer)' },
    { name: 'mistral:instruct', purpose: 'Strategic thinking (Manager, Onboarding)' },
    { name: 'qwen2.5-coder:7b-instruct', purpose: 'Code generation (Developer)' },
  ]

  try {
    const response = await fetch(`${ollamaUrl}/api/tags`)
    const data = await response.json()
    const installedModels = data.models?.map((m: any) => m.name) || []

    for (const model of requiredModels) {
      const isInstalled = installedModels.some((m: string) => m.startsWith(model.name.split(':')[0]))
      if (isInstalled) {
        console.log(`   ✅ ${model.name} - ${model.purpose}`)
      } else {
        console.log(`   ❌ ${model.name} - ${model.purpose}`)
        console.log(`      💡 Install with: ollama pull ${model.name}`)
      }
    }
  } catch (error) {
    console.log('   ❌ Could not check models')
  }

  console.log('')

  // Test 3: Test inference
  console.log('3️⃣ Testing inference with mistral:instruct...')
  try {
    const testPrompt = 'Say "Hello, Triumphus!" in exactly those words.'
    console.log(`   📝 Prompt: "${testPrompt}"`)

    const response = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'mistral:instruct',
        prompt: testPrompt,
        stream: false,
        options: {
          temperature: 0.3,
          num_ctx: 2048,
          num_predict: 100,
        },
      }),
    })

    if (response.ok) {
      const data = await response.json()
      console.log(`   ✅ Response: "${data.response.trim()}"`)
      console.log(`   ⏱️  Generated in ${(data.total_duration / 1e9).toFixed(2)}s`)
    } else {
      const error = await response.text()
      console.log('   ❌ Failed to generate response')
      console.log('   💡 Error:', error)
    }
  } catch (error) {
    console.log('   ❌ Inference test failed')
    console.log('   💡', error)
  }

  console.log('')

  // Test 4: Check environment configuration
  console.log('4️⃣ Checking environment configuration...')
  const envVars = [
    'DEFAULT_AI_PROVIDER',
    'OLLAMA_BASE_URL',
    'OLLAMA_MODEL_DEFAULT',
    'OLLAMA_MODEL_SMALL',
    'OLLAMA_MODEL_LARGE',
    'OLLAMA_MODEL_CODER',
  ]

  for (const varName of envVars) {
    const value = process.env[varName]
    if (value) {
      console.log(`   ✅ ${varName}="${value}"`)
    } else {
      console.log(`   ⚠️  ${varName} not set (using defaults)`)
    }
  }

  console.log('')
  console.log('🎉 Test complete!')
  console.log('')
  console.log('📝 Next steps:')
  console.log('   1. If any models are missing: ollama pull [model-name]')
  console.log('   2. Run: npm run dev')
  console.log('   3. Visit: http://localhost:3000/start')
  console.log('   4. Start chatting with the AI!')
}

// Run the test
testOllama().catch(console.error)
