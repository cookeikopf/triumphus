/**
 * ToolExecutor - Core framework for agent tool execution
 * Manages tool registration, permissions, execution, and auditing
 */

import { db } from '@/lib/db'

export interface Tool {
  id: string
  name: string
  description: string
  category: ToolCategory
  parameters: ToolParameter[]
  requiresApproval: boolean
  costEstimate?: number // Estimated cost in cents
  execute: (params: any, context: ToolContext) => Promise<ToolResult>
  validate: (params: any) => ValidationResult
}

export enum ToolCategory {
  DEVELOPMENT = 'development',
  MARKETING = 'marketing',
  ANALYTICS = 'analytics',
  COMMUNICATION = 'communication',
  DEPLOYMENT = 'deployment',
  PAYMENT = 'payment',
  CONTENT = 'content',
  RESEARCH = 'research',
  FILE_SYSTEM = 'file_system',
}

export interface ToolParameter {
  name: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array'
  description: string
  required: boolean
  default?: any
  validation?: {
    min?: number
    max?: number
    pattern?: string
    enum?: any[]
  }
}

export interface ToolContext {
  userId: string
  projectId: string
  agentId: string
  agentName: string
  environment: 'development' | 'production'
  budget?: number
  approvals?: string[]
}

export interface ToolResult {
  success: boolean
  output?: any  // Optional - can use data instead
  data?: any  // Alias for output - for backwards compatibility with API routes
  error?: string
  cost?: number
  duration?: number
  metadata?: Record<string, any>
}

export interface ValidationResult {
  valid: boolean
  errors?: string[]
  warnings?: string[]
}

export interface ToolExecution {
  id: string
  toolId: string
  agentId: string
  projectId: string
  parameters: any
  result?: ToolResult
  status: 'pending' | 'approved' | 'running' | 'completed' | 'failed' | 'cancelled'
  error?: string
  startedAt?: Date
  completedAt?: Date
  approvedBy?: string
  cost?: number
}

/**
 * Main ToolExecutor class
 */
export class ToolExecutor {
  private tools: Map<string, Tool> = new Map()
  private executionQueue: ToolExecution[] = []
  private rateLimits: Map<string, RateLimit> = new Map()

  constructor() {
    this.initializeRateLimits()
  }

  /**
   * Register a tool for use by agents
   */
  registerTool(tool: Tool): void {
    if (this.tools.has(tool.id)) {
      throw new Error(`Tool ${tool.id} is already registered`)
    }

    // Validate tool structure
    this.validateToolDefinition(tool)

    this.tools.set(tool.id, tool)
    console.log(`[ToolExecutor] Registered tool: ${tool.name} (${tool.id})`)
  }

  /**
   * Get a registered tool
   */
  getTool(toolId: string): Tool | undefined {
    return this.tools.get(toolId)
  }

  /**
   * Get all tools in a category
   */
  getToolsByCategory(category: ToolCategory): Tool[] {
    return Array.from(this.tools.values()).filter(tool => tool.category === category)
  }

  /**
   * Execute a tool with proper validation and auditing
   */
  async executeTool(
    toolId: string,
    parameters: any,
    context: ToolContext,
    userApproval?: boolean
  ): Promise<ToolResult> {
    const tool = this.tools.get(toolId)
    if (!tool) {
      throw new Error(`Tool ${toolId} not found`)
    }

    // Validate parameters
    const validation = tool.validate(parameters)
    if (!validation.valid) {
      return {
        success: false,
        output: null,
        error: `Validation failed: ${validation.errors?.join(', ')}`,
      }
    }

    // Check rate limits
    if (!this.checkRateLimit(toolId, context.userId)) {
      return {
        success: false,
        output: null,
        error: 'Rate limit exceeded. Please try again later.',
      }
    }

    // Check if approval is required
    if (tool.requiresApproval && !userApproval) {
      const execution = await this.createPendingExecution(tool, parameters, context)
      return {
        success: false,
        output: {
          executionId: execution.id,
          message: 'This tool requires user approval before execution.',
          estimatedCost: tool.costEstimate,
        },
        error: 'Approval required',
      }
    }

    // Check budget if applicable
    if (tool.costEstimate && context.budget) {
      if (tool.costEstimate > context.budget) {
        return {
          success: false,
          output: null,
          error: `Insufficient budget. Required: $${(tool.costEstimate / 100).toFixed(2)}, Available: $${(context.budget / 100).toFixed(2)}`,
        }
      }
    }

    // Execute the tool
    const startTime = Date.now()
    let result: ToolResult

    try {
      console.log(`[ToolExecutor] Executing ${tool.name} for ${context.agentName}`)

      // Record execution start
      const executionId = await this.recordExecutionStart(tool, parameters, context)

      // Execute with timeout
      result = await this.executeWithTimeout(
        tool.execute(parameters, context),
        30000 // 30 second timeout
      )

      // Record execution completion
      await this.recordExecutionComplete(executionId, result)

      // Update budget if cost incurred
      if (result.cost) {
        await this.updateBudget(context.projectId, result.cost)
      }

      console.log(`[ToolExecutor] ${tool.name} completed successfully`)
    } catch (error) {
      console.error(`[ToolExecutor] ${tool.name} failed:`, error)
      result = {
        success: false,
        output: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }

    result.duration = Date.now() - startTime
    return result
  }

  /**
   * Approve a pending tool execution
   */
  async approvePendingExecution(
    executionId: string,
    userId: string
  ): Promise<ToolResult> {
    // Get pending execution from database
    const execution = await this.getPendingExecution(executionId)

    if (!execution) {
      return {
        success: false,
        output: null,
        error: 'Execution not found',
      }
    }

    if (execution.status !== 'pending') {
      return {
        success: false,
        output: null,
        error: 'Execution is not pending approval',
      }
    }

    // Mark as approved and execute
    await this.markExecutionApproved(executionId, userId)

    const tool = this.tools.get(execution.toolId)
    if (!tool) {
      throw new Error('Tool not found')
    }

    const context: ToolContext = {
      userId: execution.userId,
      projectId: execution.projectId,
      agentId: execution.agentId,
      agentName: execution.agentName,
      environment: 'production',
      approvals: [userId],
    }

    return this.executeTool(execution.toolId, execution.parameters, context, true)
  }

  /**
   * Execute with timeout
   */
  private async executeWithTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number
  ): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error('Execution timeout')), timeoutMs)
      ),
    ])
  }

  /**
   * Validate tool definition
   */
  private validateToolDefinition(tool: Tool): void {
    if (!tool.id || !tool.name || !tool.description) {
      throw new Error('Tool must have id, name, and description')
    }

    if (typeof tool.execute !== 'function') {
      throw new Error('Tool must have execute function')
    }

    if (typeof tool.validate !== 'function') {
      throw new Error('Tool must have validate function')
    }

    // Validate parameters
    for (const param of tool.parameters) {
      if (!param.name || !param.type || !param.description) {
        throw new Error('Tool parameters must have name, type, and description')
      }
    }
  }

  /**
   * Initialize rate limits
   */
  private initializeRateLimits(): void {
    // Set default rate limits per tool category
    this.rateLimits.set('development', { limit: 100, window: 3600000 }) // 100 per hour
    this.rateLimits.set('marketing', { limit: 50, window: 3600000 }) // 50 per hour
    this.rateLimits.set('deployment', { limit: 10, window: 3600000 }) // 10 per hour
    this.rateLimits.set('payment', { limit: 20, window: 3600000 }) // 20 per hour
  }

  /**
   * Check rate limit
   */
  private checkRateLimit(toolId: string, userId: string): boolean {
    // Implement rate limiting logic
    // For now, return true
    return true
  }

  /**
   * Create pending execution record
   */
  private async createPendingExecution(
    tool: Tool,
    parameters: any,
    context: ToolContext
  ): Promise<{ id: string }> {
    // Save to database
    // For now, return mock ID
    return {
      id: `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    }
  }

  /**
   * Get pending execution
   */
  private async getPendingExecution(executionId: string): Promise<any> {
    // Get from database
    // For now, return null
    return null
  }

  /**
   * Mark execution as approved
   */
  private async markExecutionApproved(executionId: string, userId: string): Promise<void> {
    // Update database
  }

  /**
   * Record execution start
   */
  private async recordExecutionStart(
    tool: Tool,
    parameters: any,
    context: ToolContext
  ): Promise<string> {
    // Save to database
    return `exec_${Date.now()}`
  }

  /**
   * Record execution completion
   */
  private async recordExecutionComplete(
    executionId: string,
    result: ToolResult
  ): Promise<void> {
    // Update database
  }

  /**
   * Update project budget
   */
  private async updateBudget(projectId: string, cost: number): Promise<void> {
    // Update budget in database
  }
}

interface RateLimit {
  limit: number
  window: number // in milliseconds
}

// Export singleton instance
export const toolExecutor = new ToolExecutor()