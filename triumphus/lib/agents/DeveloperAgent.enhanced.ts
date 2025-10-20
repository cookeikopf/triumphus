/**
 * Enhanced DeveloperAgent - Real development with code execution
 * Writes code, executes it in sandbox, fixes errors, and iterates
 */

import { BaseAgent, AgentTask, AgentResult } from './BaseAgent'
import { DeveloperOutput } from '@/types/agents'
import { db } from '@/lib/db'
import { codeExecutionTool, CodeExecutionParams } from '@/lib/tools/CodeExecutionTool'
import { Language, detectLanguage } from '@/lib/services/judge0'

export interface EnhancedDeveloperTask extends AgentTask {
  type: 'CREATE_LANDING_PAGE' | 'EXECUTE_CODE' | 'FIX_ERRORS' | 'CREATE_COMPONENT' | 'TEST_CODE'
  code?: string
  language?: Language
  testCases?: Array<{ input: string; expectedOutput: string }>
  previousErrors?: string[]
  feedback?: string
}

export class EnhancedDeveloperAgent extends BaseAgent {
  private maxIterations = 3

  constructor() {
    super({
      name: 'Developer',
      role: 'Full-Stack Engineer',
      model: 'gpt-4',
      temperature: 0.3, // Lower for more deterministic code
      maxTokens: 4000,
    })
  }

  protected getSystemPrompt(): string {
    return `You are an expert full-stack developer with the following capabilities:

CORE RESPONSIBILITIES:
1. Write clean, production-ready code
2. Test code in sandbox environments
3. Debug and fix errors iteratively
4. Create responsive, accessible web applications
5. Follow modern best practices

DEVELOPMENT WORKFLOW:
1. Write code based on requirements
2. Test the code in sandbox
3. Analyze errors and fix them
4. Iterate until code works correctly
5. Document the final solution

CODE QUALITY STANDARDS:
- Write clean, readable code with comments
- Handle errors gracefully
- Use modern JavaScript/TypeScript features
- Make responsive designs with Tailwind CSS
- Ensure accessibility (ARIA, semantic HTML)
- Optimize for performance

ERROR HANDLING:
- Analyze error messages carefully
- Fix root causes, not symptoms
- Test fixes before submitting
- Learn from previous attempts

OUTPUT FORMAT:
Always respond in JSON format with structured code and explanations.`
  }

  async execute(task: EnhancedDeveloperTask): Promise<AgentResult> {
    console.log(`[${this.name}] Starting task: ${task.type}`)

    try {
      switch (task.type) {
        case 'CREATE_LANDING_PAGE':
          return await this.createLandingPage(task)
        case 'EXECUTE_CODE':
          return await this.executeAndValidateCode(task)
        case 'FIX_ERRORS':
          return await this.fixCodeErrors(task)
        case 'CREATE_COMPONENT':
          return await this.createComponent(task)
        case 'TEST_CODE':
          return await this.testCode(task)
        default:
          return await this.createLandingPage(task)
      }
    } catch (error) {
      console.error(`[${this.name}] Error:`, error)
      return {
        success: false,
        output: null,
        tokensUsed: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Create landing page with iterative testing
   */
  private async createLandingPage(task: EnhancedDeveloperTask): Promise<AgentResult> {
    await this.updateAgentStatus(task.projectId, 'WORKING', 10)

    // Get project and strategy
    const project = await db.project.findUnique({
      where: { id: task.projectId },
      include: {
        outputs: {
          where: { type: 'STRATEGY' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    })

    if (!project) {
      throw new Error('Project not found')
    }

    const strategy = project.outputs[0]?.content
      ? JSON.parse(project.outputs[0].content)
      : null

    await this.updateAgentStatus(task.projectId, 'WORKING', 30)

    // Generate landing page code
    const prompt = `Create a modern, professional landing page for:

Business: ${project.name}
Description: ${project.description}
Value Proposition: ${strategy?.valueProposition || 'Innovative solution'}
Target Market: ${project.targetMarket}
Key Features: ${strategy?.keyFeatures?.slice(0, 5).join(', ') || 'Core features'}

Requirements:
1. Hero section with compelling headline and CTA
2. Features section (3-4 key benefits)
3. Social proof section
4. Final CTA section
5. Responsive design (mobile-first)
6. Modern aesthetics with Tailwind CSS
7. Accessible (ARIA labels, semantic HTML)
8. Fast loading (optimized assets)

Return in JSON format:
{
  "html": "Complete HTML with Tailwind CDN",
  "explanation": "Brief explanation of design choices",
  "files": [
    {
      "name": "index.html",
      "content": "full file content",
      "type": "html"
    }
  ],
  "features": ["list of implemented features"],
  "testable": true/false
}`

    const { content, tokensUsed } = await this.callAI(task.userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: prompt },
    ])

    await this.updateAgentStatus(task.projectId, 'WORKING', 70)

    const developerOutput = this.parseJSON<DeveloperOutput>(content, {
      html: '<h1>Landing page generation in progress...</h1>',
      css: '',
      files: [],
    })

    // Save output
    const outputId = await this.saveOutput(
      task.projectId,
      'CODE',
      'Landing Page',
      developerOutput
    )

    await this.updateAgentStatus(task.projectId, 'COMPLETED', 100)

    // Log creation
    await this.auditLog(task.userId, task.projectId, 'LANDING_PAGE_CREATED', {
      outputId,
      tokensUsed,
      filesCreated: developerOutput.files.length,
    })

    return {
      success: true,
      output: developerOutput,
      tokensUsed,
    }
  }

  /**
   * Execute code in sandbox and validate
   */
  private async executeAndValidateCode(task: EnhancedDeveloperTask): Promise<AgentResult> {
    if (!task.code || !task.language) {
      throw new Error('Code and language are required for execution')
    }

    console.log(`[${this.name}] Executing ${task.language} code in sandbox...`)

    // Prepare execution context
    const context = {
      userId: task.userId,
      projectId: task.projectId,
      agentId: task.id || 'developer',
      agentName: this.name,
      environment: 'production' as const,
    }

    // Execute code
    const execParams: CodeExecutionParams = {
      code: task.code,
      language: task.language,
      stdin: task.input?.stdin,
      expectedOutput: task.testCases?.[0]?.expectedOutput,
    }

    const execResult = await codeExecutionTool.execute(execParams, context)

    if (!execResult.success) {
      // Code execution failed - attempt to fix
      return await this.fixCodeErrors({
        ...task,
        type: 'FIX_ERRORS',
        previousErrors: [execResult.error || 'Execution failed'],
      })
    }

    const output = execResult.output as any

    // Validate test cases if provided
    if (task.testCases && task.testCases.length > 0) {
      const testResults = await this.runTestCases(task.code, task.language, task.testCases, context)

      if (!testResults.allPassed) {
        // Tests failed - fix the code
        return await this.fixCodeErrors({
          ...task,
          type: 'FIX_ERRORS',
          previousErrors: testResults.failures.map(f => `Test failed: ${f.input} -> Expected: ${f.expected}, Got: ${f.actual}`),
        })
      }
    }

    return {
      success: true,
      output: {
        executionResult: output,
        stdout: output.stdout,
        stderr: output.stderr,
        exitCode: output.exitCode,
        executionTime: output.executionTime,
        status: output.status,
      },
      tokensUsed: 0, // No AI tokens used for execution
    }
  }

  /**
   * Fix code errors iteratively
   */
  private async fixCodeErrors(task: EnhancedDeveloperTask): Promise<AgentResult> {
    if (!task.code || !task.language) {
      throw new Error('Code and language required for fixing errors')
    }

    const iteration = (task.previousErrors?.length || 0) + 1

    if (iteration > this.maxIterations) {
      return {
        success: false,
        output: {
          message: 'Maximum fix iterations reached',
          lastCode: task.code,
          errors: task.previousErrors,
        },
        tokensUsed: 0,
        error: 'Could not fix errors after maximum attempts',
      }
    }

    console.log(`[${this.name}] Fixing errors (attempt ${iteration}/${this.maxIterations})...`)

    // Ask AI to fix the errors
    const fixPrompt = `Fix the following ${task.language} code that has errors:

CODE:
\`\`\`${task.language}
${task.code}
\`\`\`

ERRORS:
${task.previousErrors?.map((e, i) => `${i + 1}. ${e}`).join('\n')}

${task.feedback ? `FEEDBACK:\n${task.feedback}` : ''}

Analyze the errors and provide a corrected version of the code.

Return in JSON format:
{
  "fixedCode": "The corrected code",
  "explanation": "What was wrong and how you fixed it",
  "changes": ["List of specific changes made"]
}`

    const { content, tokensUsed } = await this.callAI(task.userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: fixPrompt },
    ])

    const fixResult = this.parseJSON<{ fixedCode: string; explanation: string; changes: string[] }>(
      content,
      {
        fixedCode: task.code,
        explanation: 'Unable to fix',
        changes: [],
      }
    )

    // Test the fixed code
    const testResult = await this.executeAndValidateCode({
      ...task,
      type: 'EXECUTE_CODE',
      code: fixResult.fixedCode,
      previousErrors: [...(task.previousErrors || [])],
    })

    if (testResult.success) {
      return {
        success: true,
        output: {
          fixedCode: fixResult.fixedCode,
          explanation: fixResult.explanation,
          changes: fixResult.changes,
          executionResult: testResult.output,
          iterations: iteration,
        },
        tokensUsed,
      }
    }

    // Still has errors - recurse
    return await this.fixCodeErrors({
      ...task,
      code: fixResult.fixedCode,
      previousErrors: [
        ...(task.previousErrors || []),
        testResult.error || 'Unknown error',
      ],
    })
  }

  /**
   * Create a React/TypeScript component
   */
  private async createComponent(task: EnhancedDeveloperTask): Promise<AgentResult> {
    const prompt = `Create a React TypeScript component based on:

${task.input?.description || 'Component requirements'}

Requirements:
- Use TypeScript with proper types
- Use Tailwind CSS for styling
- Follow React best practices
- Include prop types interface
- Add JSDoc comments
- Make it reusable

Return in JSON format:
{
  "code": "The component code",
  "props": "Props interface definition",
  "usage": "Example usage",
  "dependencies": ["required npm packages"]
}`

    const { content, tokensUsed } = await this.callAI(task.userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: prompt },
    ])

    const component = this.parseJSON(content, {
      code: '// Component generation failed',
      props: '',
      usage: '',
      dependencies: [],
    })

    return {
      success: true,
      output: component,
      tokensUsed,
    }
  }

  /**
   * Test code with multiple test cases
   */
  private async testCode(task: EnhancedDeveloperTask): Promise<AgentResult> {
    if (!task.code || !task.language || !task.testCases) {
      throw new Error('Code, language, and test cases required')
    }

    const context = {
      userId: task.userId,
      projectId: task.projectId,
      agentId: task.id || 'developer',
      agentName: this.name,
      environment: 'production' as const,
    }

    const testResults = await this.runTestCases(
      task.code,
      task.language,
      task.testCases,
      context
    )

    return {
      success: testResults.allPassed,
      output: testResults,
      tokensUsed: 0,
    }
  }

  /**
   * Run multiple test cases
   */
  private async runTestCases(
    code: string,
    language: Language,
    testCases: Array<{ input: string; expectedOutput: string }>,
    context: any
  ): Promise<{
    allPassed: boolean
    passed: number
    failed: number
    failures: Array<{ input: string; expected: string; actual: string }>
  }> {
    const results = {
      allPassed: true,
      passed: 0,
      failed: 0,
      failures: [] as Array<{ input: string; expected: string; actual: string }>,
    }

    for (const testCase of testCases) {
      const execParams: CodeExecutionParams = {
        code,
        language,
        stdin: testCase.input,
        expectedOutput: testCase.expectedOutput,
      }

      const execResult = await codeExecutionTool.execute(execParams, context)

      if (execResult.success && (execResult.output as any).success) {
        results.passed++
      } else {
        results.failed++
        results.allPassed = false
        results.failures.push({
          input: testCase.input,
          expected: testCase.expectedOutput,
          actual: (execResult.output as any)?.stdout || 'No output',
        })
      }
    }

    return results
  }

  /**
   * Analyze code complexity
   */
  async analyzeCode(code: string, language: Language): Promise<any> {
    const lines = code.split('\n').length
    const functions = code.match(/function\s+\w+/g)?.length || 0
    const complexity = lines > 100 ? 'high' : lines > 50 ? 'medium' : 'low'

    return {
      lines,
      functions,
      complexity,
      language,
      maintainability: complexity === 'low' ? 'good' : 'needs review',
    }
  }
}

// Export singleton instance
export const enhancedDeveloperAgent = new EnhancedDeveloperAgent()