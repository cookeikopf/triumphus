/**
 * CodeExecutionTool - Executes code in sandboxed environments with tier-based limits
 * Uses Judge0 API for secure code execution
 */

import {
  Tool,
  ToolCategory,
  ToolContext,
  ToolResult,
  ValidationResult
} from './ToolExecutor'
import {
  judge0Service,
  Language,
  detectLanguage,
  CodeExecutionRequest,
  CodeExecutionResult
} from '@/lib/services/judge0'
import { db } from '@/lib/db'
import { isFeatureEnabled } from '@/lib/env'

export interface CodeExecutionParams {
  code: string
  language: Language | string
  stdin?: string
  expectedOutput?: string
  filename?: string
  timeLimit?: number
  memoryLimit?: number
}

export interface CodeExecutionOutput {
  stdout: string | null
  stderr: string | null
  exitCode: number | null
  executionTime: string | null
  memoryUsage: number | null
  status: string
  success: boolean
  compilationOutput?: string | null
  message?: string | null
}

// Sandbox limits per subscription tier
export const SANDBOX_LIMITS = {
  FREE: {
    executionsPerMonth: 0,  // No code execution in free tier
    maxExecutionTime: 0,
    maxMemoryMB: 0,
    allowedLanguages: [] as Language[],
  },
  STARTER: {
    executionsPerMonth: 20,
    maxExecutionTime: 5,    // seconds
    maxMemoryMB: 128,
    allowedLanguages: ['javascript', 'python', 'typescript', 'html', 'css'] as Language[],
  },
  PROFESSIONAL: {
    executionsPerMonth: 100,
    maxExecutionTime: 10,   // seconds
    maxMemoryMB: 256,
    allowedLanguages: [
      'javascript', 'typescript', 'python', 'java', 'cpp', 'c',
      'csharp', 'go', 'rust', 'ruby', 'php', 'html', 'css', 'sql'
    ] as Language[],
  },
  AGENCY: {
    executionsPerMonth: 1000,
    maxExecutionTime: 30,   // seconds
    maxMemoryMB: 512,
    allowedLanguages: 'all' as const,  // All languages supported
  },
} as const

export type SubscriptionTier = keyof typeof SANDBOX_LIMITS

export class CodeExecutionTool implements Tool {
  id = 'code-execution'
  name = 'Code Execution'
  description = 'Executes code in secure sandboxed environments with Judge0'
  category = ToolCategory.DEVELOPMENT
  requiresApproval = false
  costEstimate = 0 // Using free Judge0 tier

  parameters = [
    {
      name: 'code',
      type: 'string' as const,
      description: 'The code to execute',
      required: true,
    },
    {
      name: 'language',
      type: 'string' as const,
      description: 'Programming language',
      required: true,
    },
    {
      name: 'stdin',
      type: 'string' as const,
      description: 'Standard input for the program',
      required: false,
    },
    {
      name: 'expectedOutput',
      type: 'string' as const,
      description: 'Expected output for testing',
      required: false,
    },
  ]

  /**
   * Validate parameters
   */
  validate(params: CodeExecutionParams): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []

    if (!params.code || params.code.trim().length === 0) {
      errors.push('Code is required')
    }

    if (!params.language) {
      errors.push('Language is required')
    }

    // Check if code execution is enabled
    if (!isFeatureEnabled('code_execution')) {
      errors.push('Code execution is disabled. Set ENABLE_CODE_EXECUTION=true in environment')
    }

    // Validate code size (max 64KB for Judge0 free tier)
    if (params.code && params.code.length > 65536) {
      errors.push('Code exceeds maximum size of 64KB')
    }

    // Validate time limit
    if (params.timeLimit && params.timeLimit > 30) {
      warnings.push('Time limit exceeds 30 seconds, will be capped')
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    }
  }

  /**
   * Execute code with sandbox limits
   */
  async execute(
    params: CodeExecutionParams,
    context: ToolContext
  ): Promise<ToolResult> {
    try {
      console.log(`[CodeExecutionTool] Starting execution for ${params.language}`)

      // Check user's subscription tier and limits
      const limits = await this.getUserLimits(context.userId)
      if (!limits.canExecute) {
        return {
          success: false,
          output: null,
          error: limits.error || 'Code execution not available in your subscription tier',
        }
      }

      // Check language restrictions
      if (!this.isLanguageAllowed(params.language as Language, limits.tier)) {
        return {
          success: false,
          output: null,
          error: `Language ${params.language} not available in ${limits.tier} tier`,
        }
      }

      // Record execution usage
      await this.recordUsage(context.userId, context.projectId)

      // Prepare execution request
      const request: CodeExecutionRequest = {
        sourceCode: params.code,
        language: params.language as Language,
        stdin: params.stdin,
        expectedOutput: params.expectedOutput,
        cpuTimeLimit: Math.min(
          params.timeLimit || limits.maxExecutionTime,
          limits.maxExecutionTime
        ),
        memoryLimit: limits.maxMemoryMB * 1024, // Convert MB to KB
      }

      // Execute code via Judge0
      const result = await judge0Service.executeCode(request)

      // Format output
      const output: CodeExecutionOutput = {
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.exit_code,
        executionTime: result.time,
        memoryUsage: result.memory,
        status: result.status.description,
        success: result.success,
        compilationOutput: result.compile_output,
        message: result.message,
      }

      console.log(`[CodeExecutionTool] Execution completed: ${output.status}`)

      // Log execution in audit trail
      await this.auditLog(context, params, output)

      return {
        success: true,
        output,
        metadata: {
          language: params.language,
          executionTime: result.time,
          memoryUsage: result.memory,
          statusCode: result.status.id,
        },
      }
    } catch (error) {
      console.error('[CodeExecutionTool] Error:', error)
      return {
        success: false,
        output: null,
        error: error instanceof Error ? error.message : 'Code execution failed',
      }
    }
  }

  /**
   * Get user's execution limits based on subscription
   */
  private async getUserLimits(userId: string): Promise<{
    canExecute: boolean
    tier: SubscriptionTier
    executionsRemaining: number
    maxExecutionTime: number
    maxMemoryMB: number
    error?: string
  }> {
    // Get user's subscription tier
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionTier: true,
        platformTokensUsed: true,
        platformTokensLimit: true,
      },
    })

    if (!user) {
      return {
        canExecute: false,
        tier: 'FREE',
        executionsRemaining: 0,
        maxExecutionTime: 0,
        maxMemoryMB: 0,
        error: 'User not found',
      }
    }

    // Map subscription tier
    const tierMap: Record<string, SubscriptionTier> = {
      'free': 'FREE',
      'starter': 'STARTER',
      'pro': 'PROFESSIONAL',
      'professional': 'PROFESSIONAL',
      'agency': 'AGENCY',
    }

    const tier = tierMap[user.subscriptionTier.toLowerCase()] || 'FREE'
    const limits = SANDBOX_LIMITS[tier]

    if (tier === 'FREE') {
      return {
        canExecute: false,
        tier,
        executionsRemaining: 0,
        maxExecutionTime: 0,
        maxMemoryMB: 0,
        error: 'Code execution not available in free tier. Upgrade to Starter or higher.',
      }
    }

    // Count executions this month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const executionCount = await db.auditLogEntry.count({
      where: {
        agentName: 'Developer',
        action: 'CODE_EXECUTION',
        timestamp: {
          gte: startOfMonth,
        },
      },
    })

    const executionsRemaining = Math.max(0, limits.executionsPerMonth - executionCount)

    return {
      canExecute: executionsRemaining > 0,
      tier,
      executionsRemaining,
      maxExecutionTime: limits.maxExecutionTime,
      maxMemoryMB: limits.maxMemoryMB,
      error: executionsRemaining === 0
        ? `Monthly execution limit reached (${limits.executionsPerMonth}). Upgrade or wait for next month.`
        : undefined,
    }
  }

  /**
   * Check if language is allowed for tier
   */
  private isLanguageAllowed(language: Language, tier: SubscriptionTier): boolean {
    const limits = SANDBOX_LIMITS[tier]

    if (limits.allowedLanguages === 'all') {
      return true
    }

    return (limits.allowedLanguages as Language[]).includes(language)
  }

  /**
   * Record code execution usage
   */
  private async recordUsage(userId: string, projectId: string): Promise<void> {
    // Update user's token usage (treat 1 execution as 100 tokens for tracking)
    await db.user.update({
      where: { id: userId },
      data: {
        platformTokensUsed: {
          increment: 100,
        },
      },
    })

    // Note: In production, you might want to track this separately
    // in a dedicated CodeExecution table for better analytics
  }

  /**
   * Log execution in audit trail
   */
  private async auditLog(
    context: ToolContext,
    params: CodeExecutionParams,
    output: CodeExecutionOutput
  ): Promise<void> {
    try {
      await db.auditLogEntry.create({
        data: {
          projectId: context.projectId,
          agentId: context.agentId,
          agentName: 'Developer',
          action: 'CODE_EXECUTION',
          type: output.success ? 'success' : 'error',
          details: JSON.stringify({
            language: params.language,
            executionTime: output.executionTime,
            memoryUsage: output.memoryUsage,
            status: output.status,
            stdout: output.stdout?.substring(0, 500), // Limit log size
            stderr: output.stderr?.substring(0, 500),
          }),
        },
      })
    } catch (error) {
      console.error('[CodeExecutionTool] Failed to create audit log:', error)
    }
  }

  /**
   * Get available languages for user's tier
   */
  async getAvailableLanguages(userId: string): Promise<Language[]> {
    const limits = await this.getUserLimits(userId)
    const tierLimits = SANDBOX_LIMITS[limits.tier]

    if (tierLimits.allowedLanguages === 'all') {
      return Object.keys(SANDBOX_LIMITS.AGENCY.allowedLanguages) as Language[]
    }

    return tierLimits.allowedLanguages as Language[]
  }

  /**
   * Test code execution setup
   */
  async testSetup(): Promise<boolean> {
    if (!isFeatureEnabled('code_execution')) {
      console.warn('⚠️ Code execution is disabled in environment')
      return false
    }

    return judge0Service.testConnection()
  }
}

// Export singleton instance
export const codeExecutionTool = new CodeExecutionTool()