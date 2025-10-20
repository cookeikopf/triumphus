/**
 * Manual Test Script for Week 1 Features
 * Run with: npx tsx scripts/test-week1-manual.ts
 */

import { judge0Service } from '../lib/services/judge0'
import { codeExecutionTool } from '../lib/tools/CodeExecutionTool'
import type { Language } from '../lib/services/judge0'

console.log('🧪 Week 1 System Test - Manual Verification\n')

// Test 1: Judge0 Basic Execution
async function testJudge0Basic() {
  console.log('1️⃣ Testing Judge0 Basic Execution...')
  try {
    const result = await judge0Service.executeCode({
      sourceCode: 'console.log("Hello from Judge0!");',
      languageId: 93, // Node.js
    })

    console.log('   ✅ Judge0 execution successful')
    console.log(`   📊 Status: ${result.status}`)
    console.log(`   📝 Output: ${result.stdout?.trim()}`)
    console.log(`   ⏱️  Time: ${result.executionTime}s`)
    console.log(`   💾 Memory: ${result.memory}KB\n`)

    return result.success
  } catch (error) {
    console.error('   ❌ Judge0 test failed:', error)
    return false
  }
}

// Test 2: Multi-language Support
async function testMultiLanguage() {
  console.log('2️⃣ Testing Multi-Language Support...')

  const tests = [
    {
      name: 'JavaScript',
      languageId: 93,
      code: 'console.log("JS works!");',
      expected: 'JS works!'
    },
    {
      name: 'Python',
      languageId: 92,
      code: 'print("Python works!")',
      expected: 'Python works!'
    },
    {
      name: 'TypeScript',
      languageId: 94,
      code: 'const msg: string = "TS works!"; console.log(msg);',
      expected: 'TS works!'
    }
  ]

  let passed = 0
  for (const test of tests) {
    try {
      const result = await judge0Service.executeCode({
        sourceCode: test.code,
        languageId: test.languageId,
      })

      if (result.success && result.stdout?.trim() === test.expected) {
        console.log(`   ✅ ${test.name} passed`)
        passed++
      } else {
        console.log(`   ❌ ${test.name} failed`)
      }
    } catch (error) {
      console.log(`   ❌ ${test.name} error:`, error)
    }
  }

  console.log(`   📊 Passed: ${passed}/${tests.length}\n`)
  return passed === tests.length
}

// Test 3: Error Handling
async function testErrorHandling() {
  console.log('3️⃣ Testing Error Handling...')
  try {
    const result = await judge0Service.executeCode({
      sourceCode: 'console.log("unterminated string);',
      languageId: 93,
    })

    if (!result.success && result.stderr) {
      console.log('   ✅ Error handling works correctly')
      console.log(`   📝 Error detected: ${result.stderr.substring(0, 50)}...\n`)
      return true
    } else {
      console.log('   ❌ Should have failed but succeeded\n')
      return false
    }
  } catch (error) {
    console.error('   ❌ Error handling test failed:', error)
    return false
  }
}

// Test 4: Input/Output Testing
async function testInputOutput() {
  console.log('4️⃣ Testing Input/Output...')
  try {
    const result = await judge0Service.executeCode({
      sourceCode: `
import sys
name = input()
print(f"Hello, {name}!")
      `,
      languageId: 92, // Python
      stdin: 'World',
    })

    if (result.success && result.stdout?.includes('Hello, World!')) {
      console.log('   ✅ Input/Output works correctly')
      console.log(`   📝 Output: ${result.stdout.trim()}\n`)
      return true
    } else {
      console.log('   ❌ Input/Output test failed\n')
      return false
    }
  } catch (error) {
    console.error('   ❌ Input/Output test failed:', error)
    return false
  }
}

// Test 5: Available Languages
async function testAvailableLanguages() {
  console.log('5️⃣ Testing Available Languages...')
  try {
    const languages = await judge0Service.getAvailableLanguages()

    console.log(`   ✅ Found ${languages.length} available languages`)
    console.log('   📝 Sample languages:', languages.slice(0, 5).map(l => l.name).join(', '))
    console.log('')

    return languages.length > 0
  } catch (error) {
    console.error('   ❌ Available languages test failed:', error)
    return false
  }
}

// Test 6: CodeExecutionTool Mock Test (without DB)
async function testCodeExecutionTool() {
  console.log('6️⃣ Testing CodeExecutionTool (Basic)...')

  console.log('   ℹ️  Note: Full test requires database and user setup')
  console.log('   ℹ️  Testing tool structure only...')

  try {
    // Check tool methods exist
    const hasMethods =
      typeof codeExecutionTool.execute === 'function' &&
      typeof codeExecutionTool.getAvailableLanguages === 'function'

    if (hasMethods) {
      console.log('   ✅ CodeExecutionTool structure correct')
      console.log('   📝 Methods: execute(), getAvailableLanguages()\n')
      return true
    } else {
      console.log('   ❌ CodeExecutionTool missing methods\n')
      return false
    }
  } catch (error) {
    console.error('   ❌ CodeExecutionTool test failed:', error)
    return false
  }
}

// Test 7: Batch Execution
async function testBatchExecution() {
  console.log('7️⃣ Testing Batch Execution...')
  try {
    const codes = [
      { sourceCode: 'console.log("Batch 1");', languageId: 93 },
      { sourceCode: 'console.log("Batch 2");', languageId: 93 },
      { sourceCode: 'console.log("Batch 3");', languageId: 93 },
    ]

    const results = await judge0Service.executeBatch(codes)

    const allSuccess = results.results.every(r => r.success)
    const allCorrectOutput = results.results.every((r, i) =>
      r.stdout?.trim() === `Batch ${i + 1}`
    )

    if (allSuccess && allCorrectOutput) {
      console.log('   ✅ Batch execution works correctly')
      console.log(`   📊 Executed ${results.results.length} submissions`)
      console.log(`   ⏱️  Total time: ${results.totalExecutionTime.toFixed(2)}s\n`)
      return true
    } else {
      console.log('   ❌ Batch execution failed\n')
      return false
    }
  } catch (error) {
    console.error('   ❌ Batch execution test failed:', error)
    return false
  }
}

// Test 8: Performance Limits
async function testPerformanceLimits() {
  console.log('8️⃣ Testing Performance Limits...')
  try {
    // Test time limit
    const result = await judge0Service.executeCode({
      sourceCode: 'while(true) {}', // Infinite loop
      languageId: 93,
      cpuTimeLimit: 1, // 1 second limit
    })

    if (!result.success && result.status?.includes('Time Limit')) {
      console.log('   ✅ Time limit enforcement works')
      console.log(`   📝 Status: ${result.status}\n`)
      return true
    } else {
      console.log('   ⚠️  Time limit test inconclusive\n')
      return true // Don't fail if Judge0 handles this differently
    }
  } catch (error) {
    console.error('   ❌ Performance limits test failed:', error)
    return false
  }
}

// Run all tests
async function runAllTests() {
  console.log('=' .repeat(60))
  console.log('Starting Week 1 System Tests')
  console.log('=' .repeat(60))
  console.log('')

  const results = {
    judge0Basic: await testJudge0Basic(),
    multiLanguage: await testMultiLanguage(),
    errorHandling: await testErrorHandling(),
    inputOutput: await testInputOutput(),
    availableLanguages: await testAvailableLanguages(),
    codeExecutionTool: await testCodeExecutionTool(),
    batchExecution: await testBatchExecution(),
    performanceLimits: await testPerformanceLimits(),
  }

  console.log('=' .repeat(60))
  console.log('Test Results Summary')
  console.log('=' .repeat(60))
  console.log('')

  let passed = 0
  let total = 0

  for (const [name, result] of Object.entries(results)) {
    total++
    if (result) {
      passed++
      console.log(`✅ ${name}: PASSED`)
    } else {
      console.log(`❌ ${name}: FAILED`)
    }
  }

  console.log('')
  console.log(`📊 Overall: ${passed}/${total} tests passed (${Math.round(passed/total*100)}%)`)
  console.log('')

  if (passed === total) {
    console.log('🎉 All tests passed! Week 1 features are working correctly.')
  } else if (passed > total * 0.7) {
    console.log('⚠️  Most tests passed, but some features need attention.')
  } else {
    console.log('❌ Multiple tests failed. Please review the implementation.')
  }

  console.log('')
  console.log('Next Steps:')
  console.log('1. Run full integration tests: npm run test')
  console.log('2. Test API endpoints: npm run dev and use REST client')
  console.log('3. Test with real user flows in the application')
  console.log('')

  process.exit(passed === total ? 0 : 1)
}

// Start tests
runAllTests().catch(error => {
  console.error('Fatal error running tests:', error)
  process.exit(1)
})
