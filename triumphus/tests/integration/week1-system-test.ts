/**
 * Week 1 System Integration Tests
 * Tests all core features: Judge0, CodeExecution, Enhanced Agents, Orchestrator
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { judge0Service } from '@/lib/services/judge0'
import { codeExecutionTool } from '@/lib/tools/CodeExecutionTool'
import { enhancedDeveloperAgent } from '@/lib/agents/DeveloperAgent.enhanced'
import { enhancedManagerAgent } from '@/lib/agents/ManagerAgent.enhanced'
import { intelligentOrchestrator } from '@/lib/agents/IntelligentOrchestrator'
import { db } from '@/lib/db'
import type { Language } from '@/lib/services/judge0'

describe('Week 1 System Integration Tests', () => {
  let testUserId: string
  let testProjectId: string

  beforeAll(async () => {
    // Create test user
    const testUser = await db.user.upsert({
      where: { email: 'test-system@triumphus.com' },
      update: {},
      create: {
        email: 'test-system@triumphus.com',
        name: 'System Test User',
        subscriptionTier: 'PROFESSIONAL', // For code execution testing
      },
    })
    testUserId = testUser.id

    // Create test project
    const testProject = await db.project.create({
      data: {
        userId: testUserId,
        name: 'System Test Project',
        description: 'Testing Week 1 features',
        targetMarket: 'Developers',
        goals: 'Test all agent capabilities',
      },
    })
    testProjectId = testProject.id
  })

  afterAll(async () => {
    // Cleanup
    await db.project.deleteMany({
      where: { id: testProjectId },
    })
    await db.user.deleteMany({
      where: { email: 'test-system@triumphus.com' },
    })
    await intelligentOrchestrator.cleanup()
  })

  describe('Judge0 Service', () => {
    it('should execute simple JavaScript code', async () => {
      const result = await judge0Service.executeCode({
        sourceCode: 'console.log("Hello from Judge0");',
        languageId: 93, // Node.js
      })

      expect(result.success).toBe(true)
      expect(result.stdout?.trim()).toBe('Hello from Judge0')
      expect(result.exitCode).toBe(0)
    }, 30000)

    it('should execute Python code', async () => {
      const result = await judge0Service.executeCode({
        sourceCode: 'print("Hello from Python")',
        languageId: 92, // Python 3
      })

      expect(result.success).toBe(true)
      expect(result.stdout?.trim()).toBe('Hello from Python')
    }, 30000)

    it('should handle code with stdin', async () => {
      const result = await judge0Service.executeCode({
        sourceCode: `
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.on('line', (line) => {
  console.log('Input was: ' + line);
  rl.close();
});
        `,
        languageId: 93,
        stdin: 'test input',
      })

      expect(result.success).toBe(true)
      expect(result.stdout).toContain('test input')
    }, 30000)

    it('should handle syntax errors', async () => {
      const result = await judge0Service.executeCode({
        sourceCode: 'console.log("missing closing quote);',
        languageId: 93,
      })

      expect(result.success).toBe(false)
      expect(result.stderr).toBeTruthy()
    }, 30000)

    it('should enforce execution time limits', async () => {
      const result = await judge0Service.executeCode({
        sourceCode: 'while(true) {}', // Infinite loop
        languageId: 93,
        cpuTimeLimit: 1, // 1 second
      })

      expect(result.success).toBe(false)
      expect(result.status).toMatch(/Time Limit Exceeded/i)
    }, 30000)
  })

  describe('CodeExecutionTool', () => {
    const executionContext = {
      userId: testUserId,
      projectId: testProjectId,
      agentId: 'test-agent',
      agentName: 'Test Agent',
      environment: 'production' as const,
    }

    it('should execute code within tier limits', async () => {
      const result = await codeExecutionTool.execute(
        {
          code: 'console.log("Testing tier limits");',
          language: 'javascript' as Language,
        },
        executionContext
      )

      expect(result.success).toBe(true)
      expect(result.output).toHaveProperty('stdout')
    }, 30000)

    it('should track monthly usage', async () => {
      // Execute code
      await codeExecutionTool.execute(
        {
          code: 'console.log("Tracking test");',
          language: 'javascript' as Language,
        },
        executionContext
      )

      // Check usage was tracked
      const usage = await db.codeExecution.findMany({
        where: {
          userId: testUserId,
          createdAt: {
            gte: new Date(new Date().setDate(1)), // This month
          },
        },
      })

      expect(usage.length).toBeGreaterThan(0)
    }, 30000)

    it('should get available languages for tier', async () => {
      const languages = await codeExecutionTool.getAvailableLanguages(testUserId)

      expect(languages).toBeInstanceOf(Array)
      expect(languages.length).toBeGreaterThan(0)
      expect(languages).toContain('javascript')
      expect(languages).toContain('python')
    })

    it('should validate expected output', async () => {
      const result = await codeExecutionTool.execute(
        {
          code: 'console.log("test output");',
          language: 'javascript' as Language,
          expectedOutput: 'test output',
        },
        executionContext
      )

      expect(result.success).toBe(true)
      expect(result.metadata?.outputMatches).toBe(true)
    }, 30000)
  })

  describe('Enhanced Developer Agent', () => {
    it('should execute and validate code', async () => {
      const result = await enhancedDeveloperAgent.execute({
        projectId: testProjectId,
        userId: testUserId,
        agentName: 'Developer',
        type: 'EXECUTE_CODE',
        code: `
function add(a, b) {
  return a + b;
}
console.log(add(2, 3));
        `,
        language: 'javascript' as Language,
        input: {},
        status: 'RUNNING',
        createdAt: new Date(),
      })

      expect(result.success).toBe(true)
      expect(result.output).toHaveProperty('executionResult')
    }, 30000)

    it('should run test cases', async () => {
      const result = await enhancedDeveloperAgent.execute({
        projectId: testProjectId,
        userId: testUserId,
        agentName: 'Developer',
        type: 'TEST_CODE',
        code: `
const input = require('fs').readFileSync(0, 'utf-8').trim();
console.log(parseInt(input) * 2);
        `,
        language: 'javascript' as Language,
        testCases: [
          { input: '5', expectedOutput: '10' },
          { input: '10', expectedOutput: '20' },
        ],
        input: {},
        status: 'RUNNING',
        createdAt: new Date(),
      })

      expect(result.success).toBe(true)
      expect(result.output).toHaveProperty('allPassed')
    }, 60000)

    it('should attempt to fix errors', async () => {
      const result = await enhancedDeveloperAgent.execute({
        projectId: testProjectId,
        userId: testUserId,
        agentName: 'Developer',
        type: 'FIX_ERRORS',
        code: 'console.log("broken code);', // Missing quote
        language: 'javascript' as Language,
        previousErrors: ['SyntaxError: Unterminated string constant'],
        input: {},
        status: 'RUNNING',
        createdAt: new Date(),
      })

      // May succeed or fail depending on AI's ability to fix
      expect(result).toHaveProperty('success')
      expect(result).toHaveProperty('output')
    }, 60000)
  })

  describe('Enhanced Manager Agent', () => {
    let testOutputId: string

    beforeAll(async () => {
      // Create test output for review
      const testOutput = await db.output.create({
        data: {
          projectId: testProjectId,
          agentId: 'test-agent-id',
          type: 'CODE',
          title: 'Test Landing Page',
          description: 'Landing page for testing',
          content: JSON.stringify({
            html: '<h1>Test</h1>',
            files: [],
          }),
          status: 'pending_review',
        },
      })
      testOutputId = testOutput.id
    })

    it('should review outputs with quality score', async () => {
      const result = await enhancedManagerAgent.execute({
        projectId: testProjectId,
        userId: testUserId,
        agentName: 'Manager',
        type: 'REVIEW_OUTPUT',
        outputId: testOutputId,
        input: {},
        status: 'RUNNING',
        createdAt: new Date(),
      })

      expect(result.success).toBe(true)
      expect(result.output).toHaveProperty('approved')
      expect(result.output).toHaveProperty('qualityScore')
      expect(result.output).toHaveProperty('feedback')
    }, 60000)

    it('should assess project health', async () => {
      const health = await enhancedManagerAgent.assessProjectHealth(testProjectId)

      expect(health).toHaveProperty('health')
      expect(health).toHaveProperty('issues')
      expect(health).toHaveProperty('recommendations')
      expect(['good', 'warning', 'critical']).toContain(health.health)
    })

    it('should determine when to intervene', async () => {
      const shouldIntervene = await enhancedManagerAgent.shouldIntervene(testProjectId)

      expect(typeof shouldIntervene).toBe('boolean')
    })
  })

  describe('Intelligent Orchestrator', () => {
    it('should start project orchestration', async () => {
      await intelligentOrchestrator.startProject(testProjectId, testUserId)

      // Wait a bit for initial task to be queued
      await new Promise(resolve => setTimeout(resolve, 2000))

      const status = await intelligentOrchestrator.getStatus(testProjectId)

      expect(status).toHaveProperty('tasks')
      expect(status.tasks.length).toBeGreaterThan(0)
    }, 10000)

    it('should get orchestration status', async () => {
      const status = await intelligentOrchestrator.getStatus(testProjectId)

      expect(status).toHaveProperty('queued')
      expect(status).toHaveProperty('running')
      expect(status).toHaveProperty('completed')
      expect(status).toHaveProperty('failed')
      expect(status).toHaveProperty('tasks')
    })

    it('should handle parallel task execution', async () => {
      const status = await intelligentOrchestrator.getStatus(testProjectId)

      // Should support up to 3 concurrent tasks
      expect(status.running).toBeLessThanOrEqual(3)
    })
  })

  describe('End-to-End Integration', () => {
    it('should complete full agent workflow', async () => {
      // Create a new project for clean E2E test
      const e2eProject = await db.project.create({
        data: {
          userId: testUserId,
          name: 'E2E Test Project',
          description: 'Full workflow test',
          targetMarket: 'Developers',
          goals: 'Test complete agent workflow',
        },
      })

      try {
        // Start orchestration
        await intelligentOrchestrator.startProject(e2eProject.id, testUserId)

        // Wait for strategy creation (Manager's first task)
        await new Promise(resolve => setTimeout(resolve, 5000))

        // Check that tasks are being created
        const tasks = await db.task.findMany({
          where: { projectId: e2eProject.id },
          orderBy: { createdAt: 'desc' },
        })

        expect(tasks.length).toBeGreaterThan(0)

        // Check that agents are active
        const agents = await db.agent.findMany({
          where: { projectId: e2eProject.id },
        })

        if (agents.length > 0) {
          const activeAgents = agents.filter(a => a.status !== 'idle')
          expect(activeAgents.length).toBeGreaterThan(0)
        }

        // Check project status updated
        const updatedProject = await db.project.findUnique({
          where: { id: e2eProject.id },
        })

        expect(updatedProject?.status).toBe('processing')
      } finally {
        // Cleanup
        await db.project.delete({ where: { id: e2eProject.id } })
      }
    }, 30000)
  })
})
