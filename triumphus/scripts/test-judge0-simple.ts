/**
 * Simple Judge0 Test (No DB required)
 * Run with: npx tsx scripts/test-judge0-simple.ts
 */

import 'dotenv/config'

// Simple Judge0 client without full env validation
const JUDGE0_URL = process.env.JUDGE0_API_URL || 'https://ce.judge0.com'
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY
const JUDGE0_AUTH_TOKEN = process.env.JUDGE0_AUTH_TOKEN
const JUDGE0_AUTH_HEADER = process.env.JUDGE0_AUTH_HEADER || 'X-Auth-Token'

interface Submission {
  stdout?: string
  stderr?: string
  status: { description: string; id: number }
  time?: string
  memory?: number
}

async function createSubmission(code: string, languageId: number, stdin?: string): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = JUDGE0_API_KEY
    headers['X-RapidAPI-Host'] = 'judge0-ce.p.rapidapi.com'
  } else if (JUDGE0_AUTH_TOKEN) {
    headers[JUDGE0_AUTH_HEADER] = JUDGE0_AUTH_TOKEN
  }

  const response = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      source_code: code,
      language_id: languageId,
      stdin,
      cpu_time_limit: 5,
      memory_limit: 128000,
    }),
  })

  if (!response.ok) {
    throw new Error(`Judge0 API error: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  return data.token
}

async function getSubmission(token: string): Promise<Submission> {
  const headers: Record<string, string> = {}

  if (JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = JUDGE0_API_KEY
    headers['X-RapidAPI-Host'] = 'judge0-ce.p.rapidapi.com'
  } else if (JUDGE0_AUTH_TOKEN) {
    headers[JUDGE0_AUTH_HEADER] = JUDGE0_AUTH_TOKEN
  }

  const response = await fetch(`${JUDGE0_URL}/submissions/${token}?base64_encoded=false`, {
    headers,
  })

  if (!response.ok) {
    throw new Error(`Failed to get submission: ${response.statusText}`)
  }

  return await response.json()
}

async function executeCode(code: string, languageId: number, stdin?: string): Promise<Submission> {
  const token = await createSubmission(code, languageId, stdin)

  // Wait and check status
  for (let i = 0; i < 10; i++) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const result = await getSubmission(token)

    if (result.status.id > 2) { // Completed (success or error)
      return result
    }
  }

  throw new Error('Execution timeout')
}

async function runTests() {
  console.log('🧪 Judge0 Simple Test Suite\n')
  console.log('=' .repeat(60))
  console.log('Configuration:')
  console.log(`  URL: ${JUDGE0_URL}`)
  console.log(`  Auth: ${JUDGE0_API_KEY ? 'RapidAPI' : JUDGE0_AUTH_TOKEN ? 'Token' : 'None (Free tier)'}`)
  console.log('=' .repeat(60))
  console.log('')

  let passed = 0
  let total = 0

  // Test 1: JavaScript
  console.log('1️⃣ Testing JavaScript (Node.js)...')
  total++
  try {
    const result = await executeCode('console.log("Hello from Judge0");', 93)

    if (result.status.id === 3 && result.stdout?.trim() === 'Hello from Judge0') {
      console.log('   ✅ PASSED')
      console.log(`   📝 Output: ${result.stdout.trim()}`)
      console.log(`   ⏱️  Time: ${result.time}s`)
      passed++
    } else {
      console.log('   ❌ FAILED')
      console.log(`   Status: ${result.status.description}`)
      console.log(`   Output: ${result.stdout}`)
      console.log(`   Error: ${result.stderr}`)
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error instanceof Error ? error.message : error)
  }
  console.log('')

  // Test 2: Python
  console.log('2️⃣ Testing Python...')
  total++
  try {
    const result = await executeCode('print("Hello from Python")', 92)

    if (result.status.id === 3 && result.stdout?.trim() === 'Hello from Python') {
      console.log('   ✅ PASSED')
      console.log(`   📝 Output: ${result.stdout.trim()}`)
      passed++
    } else {
      console.log('   ❌ FAILED')
      console.log(`   Status: ${result.status.description}`)
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error instanceof Error ? error.message : error)
  }
  console.log('')

  // Test 3: TypeScript
  console.log('3️⃣ Testing TypeScript...')
  total++
  try {
    const result = await executeCode('const msg: string = "TS works"; console.log(msg);', 94)

    if (result.status.id === 3 && result.stdout?.trim() === 'TS works') {
      console.log('   ✅ PASSED')
      console.log(`   📝 Output: ${result.stdout.trim()}`)
      passed++
    } else {
      console.log('   ❌ FAILED')
      console.log(`   Status: ${result.status.description}`)
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error instanceof Error ? error.message : error)
  }
  console.log('')

  // Test 4: Error Handling
  console.log('4️⃣ Testing Error Handling...')
  total++
  try {
    const result = await executeCode('console.log("missing quote);', 93)

    if (result.status.id !== 3 && result.stderr) {
      console.log('   ✅ PASSED (Error correctly detected)')
      console.log(`   📝 Error: ${result.stderr.substring(0, 50)}...`)
      passed++
    } else {
      console.log('   ❌ FAILED (Should have errored)')
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error instanceof Error ? error.message : error)
  }
  console.log('')

  // Test 5: Input/Output
  console.log('5️⃣ Testing stdin/stdout...')
  total++
  try {
    const code = `
import sys
name = input()
print(f"Hello, {name}!")
    `.trim()

    const result = await executeCode(code, 92, 'World')

    if (result.status.id === 3 && result.stdout?.includes('Hello, World!')) {
      console.log('   ✅ PASSED')
      console.log(`   📝 Output: ${result.stdout.trim()}`)
      passed++
    } else {
      console.log('   ❌ FAILED')
      console.log(`   Status: ${result.status.description}`)
      console.log(`   Output: ${result.stdout}`)
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error instanceof Error ? error.message : error)
  }
  console.log('')

  // Test 6: Math Operations
  console.log('6️⃣ Testing Math Operations...')
  total++
  try {
    const result = await executeCode('console.log(42 * 2);', 93)

    if (result.status.id === 3 && result.stdout?.trim() === '84') {
      console.log('   ✅ PASSED')
      console.log(`   📝 Output: ${result.stdout.trim()}`)
      passed++
    } else {
      console.log('   ❌ FAILED')
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error instanceof Error ? error.message : error)
  }
  console.log('')

  // Results
  console.log('=' .repeat(60))
  console.log('Test Results')
  console.log('=' .repeat(60))
  console.log(`📊 Passed: ${passed}/${total} (${Math.round(passed/total*100)}%)`)
  console.log('')

  if (passed === total) {
    console.log('🎉 All tests passed! Judge0 integration is working perfectly.')
    console.log('')
    console.log('✅ Week 1 Core Feature: Code Execution - VERIFIED')
  } else if (passed > 0) {
    console.log('⚠️  Some tests passed, Judge0 is partially working.')
    console.log('   Please check failed tests and verify configuration.')
  } else {
    console.log('❌ All tests failed. Please check:')
    console.log('   1. Judge0 API URL is correct')
    console.log('   2. API key/auth token is valid (if using paid tier)')
    console.log('   3. Network connectivity to Judge0 service')
  }

  console.log('')
  console.log('Next Steps:')
  console.log('1. Test with database: npm run test')
  console.log('2. Start dev server: npm run dev')
  console.log('3. Test API endpoint: POST /api/code/execute')
  console.log('')

  process.exit(passed === total ? 0 : 1)
}

runTests().catch(error => {
  console.error('Fatal error:', error)
  process.exit(1)
})
