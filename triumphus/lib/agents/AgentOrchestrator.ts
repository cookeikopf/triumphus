/**
 * AgentOrchestrator - Manages and coordinates agent execution
 * Handles sequential agent execution, error recovery, and progress tracking
 */

import { ManagerAgent } from './ManagerAgent'
import { DeveloperAgent } from './DeveloperAgent'
import { MarketerAgent } from './MarketerAgent'
import { AgentTask, AgentResult } from './BaseAgent'
import { db } from '@/lib/db'

export interface OrchestrationResult {
  success: boolean
  projectId: string
  results: {
    manager?: AgentResult
    developer?: AgentResult
    marketer?: AgentResult
  }
  totalTokensUsed: number
  errors: string[]
}

/**
 * Orchestrates the execution of all agents for a project
 */
export class AgentOrchestrator {
  private managerAgent: ManagerAgent
  private developerAgent: DeveloperAgent
  private marketerAgent: MarketerAgent

  constructor() {
    this.managerAgent = new ManagerAgent()
    this.developerAgent = new DeveloperAgent()
    this.marketerAgent = new MarketerAgent()
  }

  /**
   * Execute all agents in sequence for a project
   */
  async executeAll(projectId: string, userId: string): Promise<OrchestrationResult> {
    console.log(`[Orchestrator] Starting agent execution for project ${projectId}`)

    const result: OrchestrationResult = {
      success: false,
      projectId,
      results: {},
      totalTokensUsed: 0,
      errors: [],
    }

    try {
      // Update project status
      await db.project.update({
        where: { id: projectId },
        data: {
          status: 'ACTIVE',
          phase: 'STRATEGY',
        },
      })

      // Create agent task
      const task: AgentTask = {
        projectId,
        userId,
        agentName: 'Orchestrator',
        type: 'FULL_BUILD',
        input: {},
        status: 'RUNNING',
        createdAt: new Date(),
      }

      // Step 1: Execute Manager Agent (Strategy)
      console.log(`[Orchestrator] Step 1/3: Running Manager Agent...`)
      const managerResult = await this.managerAgent.execute(task)
      result.results.manager = managerResult
      result.totalTokensUsed += managerResult.tokensUsed

      if (!managerResult.success) {
        result.errors.push(`Manager: ${managerResult.error}`)
        // Continue anyway with best effort
      }

      // Wait a moment between agents
      await this.delay(2000)

      // Step 2: Execute Developer Agent (Product)
      console.log(`[Orchestrator] Step 2/3: Running Developer Agent...`)
      const developerResult = await this.developerAgent.execute(task)
      result.results.developer = developerResult
      result.totalTokensUsed += developerResult.tokensUsed

      if (!developerResult.success) {
        result.errors.push(`Developer: ${developerResult.error}`)
      }

      // Wait a moment between agents
      await this.delay(2000)

      // Step 3: Execute Marketer Agent (Marketing)
      console.log(`[Orchestrator] Step 3/3: Running Marketer Agent...`)
      const marketerResult = await this.marketerAgent.execute(task)
      result.results.marketer = marketerResult
      result.totalTokensUsed += marketerResult.tokensUsed

      if (!marketerResult.success) {
        result.errors.push(`Marketer: ${marketerResult.error}`)
      }

      // Check overall success
      result.success =
        managerResult.success && developerResult.success && marketerResult.success

      // Final project update
      await db.project.update({
        where: { id: projectId },
        data: {
          status: result.success ? 'ACTIVE' : 'ERROR',
          phase: result.success ? 'COMPLETED' : 'STRATEGY',
          overallProgress: result.success ? 100 : 33,
        },
      })

      console.log(`[Orchestrator] Execution complete. Success: ${result.success}, Tokens used: ${result.totalTokensUsed}`)

      return result
    } catch (error) {
      console.error(`[Orchestrator] Fatal error:`, error)
      result.errors.push(`Orchestrator: ${error instanceof Error ? error.message : 'Unknown error'}`)

      // Mark project as error
      await db.project.update({
        where: { id: projectId },
        data: {
          status: 'ERROR',
        },
      })

      return result
    }
  }

  /**
   * Execute a single agent
   */
  async executeSingle(
    agentName: 'manager' | 'developer' | 'marketer',
    projectId: string,
    userId: string
  ): Promise<AgentResult> {
    console.log(`[Orchestrator] Executing ${agentName} agent for project ${projectId}`)

    const task: AgentTask = {
      projectId,
      userId,
      agentName: agentName,
      type: agentName.toUpperCase(),
      input: {},
      status: 'RUNNING',
      createdAt: new Date(),
    }

    switch (agentName) {
      case 'manager':
        return await this.managerAgent.execute(task)
      case 'developer':
        return await this.developerAgent.execute(task)
      case 'marketer':
        return await this.marketerAgent.execute(task)
      default:
        throw new Error(`Unknown agent: ${agentName}`)
    }
  }

  /**
   * Get orchestration status for a project
   */
  async getStatus(projectId: string): Promise<{
    project: any
    agents: any[]
    tasks: any[]
    outputs: any[]
  }> {
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        agents: {
          orderBy: { lastActive: 'desc' },
        },
        tasks: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        outputs: {
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!project) {
      throw new Error('Project not found')
    }

    return {
      project: {
        id: project.id,
        name: project.name,
        status: project.status,
        phase: project.phase,
        progress: project.overallProgress,
      },
      agents: project.agents.map((a) => ({
        name: a.name,
        status: a.status,
        lastActive: a.lastActive,
      })),
      tasks: project.tasks.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        description: t.description,
      })),
      outputs: project.outputs.map((o) => ({
        id: o.id,
        type: o.type,
        title: o.title,
        status: o.status,
        createdAt: o.createdAt,
      })),
    }
  }

  /**
   * Pause execution for a specified time
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  /**
   * Retry logic for failed agent executions
   */
  async retryAgent(
    agentName: 'manager' | 'developer' | 'marketer',
    projectId: string,
    userId: string,
    maxRetries: number = 2
  ): Promise<AgentResult> {
    let lastError: string = ''

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      console.log(`[Orchestrator] Retry attempt ${attempt}/${maxRetries} for ${agentName}`)

      const result = await this.executeSingle(agentName, projectId, userId)

      if (result.success) {
        return result
      }

      lastError = result.error || 'Unknown error'

      if (attempt < maxRetries) {
        await this.delay(5000) // Wait 5 seconds before retry
      }
    }

    return {
      success: false,
      output: null,
      tokensUsed: 0,
      error: `Failed after ${maxRetries} attempts: ${lastError}`,
    }
  }
}

// Export singleton instance
export const orchestrator = new AgentOrchestrator()
