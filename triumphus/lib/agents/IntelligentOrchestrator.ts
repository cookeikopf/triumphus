/**
 * IntelligentOrchestrator - Dynamic task orchestration with priority queue
 * Replaces hardcoded pipeline with intelligent task assignment and parallel execution
 */

import Bull from 'bull'
import { db } from '@/lib/db'
import { ManagerAgent } from './ManagerAgent'
import { DeveloperAgent } from './DeveloperAgent'
import { MarketerAgent } from './MarketerAgent'
import { enhancedManagerAgent } from './ManagerAgent.enhanced'
import { enhancedDeveloperAgent } from './DeveloperAgent.enhanced'
import { AgentTask, AgentResult } from './BaseAgent'
import { Task, Agent, Message } from '@prisma/client'
import { redisConfig } from '@/lib/env'
import { feedbackLoop, FeedbackSource } from '@/lib/feedback/FeedbackLoop'
import { debateProtocol, DebateType } from '@/lib/debate/DebateProtocol'
import { theCouncil, ResourceType } from '@/lib/council/TheCouncil'

// Task priority levels
export enum TaskPriority {
  CRITICAL = 0,
  HIGH = 1,
  MEDIUM = 2,
  LOW = 3,
}

// Task status
export enum TaskStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  NEEDS_REVIEW = 'needs_review',
  COMPLETED = 'completed',
  FAILED = 'failed',
  BLOCKED = 'blocked',
}

// Agent status
export enum AgentStatus {
  IDLE = 'idle',
  WORKING = 'working',
  BLOCKED = 'blocked',
  REVIEWING = 'reviewing',
}

export interface OrchestrationTask {
  id: string
  projectId: string
  userId: string
  agentName: string
  type: string
  priority: TaskPriority
  dependencies: string[]
  input: any
  retryCount?: number
  maxRetries?: number
  parentTaskId?: string
}

export interface OrchestrationResult {
  taskId: string
  agentName: string
  success: boolean
  result: any
  tokensUsed: number
  executionTime: number
  error?: string
}

/**
 * Intelligent Orchestrator with dynamic task assignment
 */
export class IntelligentOrchestrator {
  private taskQueue: Bull.Queue<OrchestrationTask>
  private agents: Map<string, any>
  private runningTasks: Map<string, OrchestrationTask>
  private completedTasks: Map<string, OrchestrationResult>

  constructor() {
    // Initialize Bull queue (uses Redis if configured, memory otherwise)
    const queueConfig = redisConfig.url
      ? { redis: redisConfig.url }
      : {} // In-memory for development

    this.taskQueue = new Bull('agent-tasks', queueConfig as any)

    // Initialize agents (use enhanced versions)
    this.agents = new Map<string, any>([
      ['Manager' as string, enhancedManagerAgent as any],
      ['Developer' as string, enhancedDeveloperAgent as any],
      ['Marketer' as string, new MarketerAgent() as any],
    ])

    this.runningTasks = new Map()
    this.completedTasks = new Map()

    // Setup queue processors
    this.setupQueueProcessors()
  }

  /**
   * Setup queue processors for parallel task execution
   */
  private setupQueueProcessors() {
    // Process tasks with concurrency based on agent availability
    this.taskQueue.process(3, async (job) => {
      const task = job.data
      console.log(`[Orchestrator] Processing task ${task.id} for ${task.agentName}`)

      try {
        // Check dependencies
        const canRun = await this.checkDependencies(task)
        if (!canRun) {
          console.log(`[Orchestrator] Task ${task.id} blocked by dependencies`)
          throw new Error('Dependencies not met - will retry')
        }

        // Execute task
        const result = await this.executeTask(task)

        // Handle result
        if (result.success) {
          await this.handleTaskSuccess(task, result)
        } else {
          await this.handleTaskFailure(task, result)
        }

        return result
      } catch (error) {
        console.error(`[Orchestrator] Task ${task.id} failed:`, error)
        throw error
      }
    })

    // Handle completed jobs
    this.taskQueue.on('completed', (job, result) => {
      console.log(`[Orchestrator] Task ${job.data.id} completed successfully`)
      this.completedTasks.set(job.data.id, result)
      this.runningTasks.delete(job.data.id)
    })

    // Handle failed jobs
    this.taskQueue.on('failed', (job, err) => {
      console.error(`[Orchestrator] Task ${job.data.id} failed:`, err.message)
      this.runningTasks.delete(job.data.id)
    })
  }

  /**
   * Start orchestration for a project
   */
  async startProject(projectId: string, userId: string): Promise<void> {
    console.log(`[Orchestrator] Starting intelligent orchestration for project ${projectId}`)

    // Convene The Council to oversee the project
    await theCouncil.convene(projectId)
    console.log(`[Orchestrator] The Council has been convened for project ${projectId}`)

    // Update project status
    await db.project.update({
      where: { id: projectId },
      data: {
        status: 'processing',
        phase: 'STRATEGY',
        startedAt: new Date(),
      },
    })

    // Create initial strategy task for Manager
    const strategyTask: OrchestrationTask = {
      id: `task_${Date.now()}_strategy`,
      projectId,
      userId,
      agentName: 'Manager',
      type: 'CREATE_STRATEGY',
      priority: TaskPriority.HIGH,
      dependencies: [],
      input: {},
    }

    // Add task to queue
    await this.addTask(strategyTask)

    // Start monitoring for new tasks
    this.startTaskMonitoring(projectId)

    // Start feedback loop monitoring for continuous learning
    await feedbackLoop.startMonitoring(projectId)
    console.log(`[Orchestrator] Started feedback loop monitoring for project ${projectId}`)
  }

  /**
   * Add task to priority queue
   */
  async addTask(task: OrchestrationTask): Promise<void> {
    console.log(`[Orchestrator] Adding task ${task.id} with priority ${task.priority}`)

    // Record in database
    await db.task.create({
      data: {
        projectId: task.projectId,
        title: task.type,
        description: `${task.agentName}: ${task.type}`,
        priority: this.getPriorityString(task.priority),
        status: 'queued',
        dependsOn: task.dependencies,
      },
    })

    // Add to Bull queue with priority
    await this.taskQueue.add(task, {
      priority: task.priority,
      attempts: task.maxRetries || 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    })

    this.runningTasks.set(task.id, task)
  }

  /**
   * Execute a task with the appropriate agent
   */
  private async executeTask(task: OrchestrationTask): Promise<OrchestrationResult> {
    const startTime = Date.now()
    const agent = this.agents.get(task.agentName)

    if (!agent) {
      throw new Error(`Agent ${task.agentName} not found`)
    }

    // Check resource allocation with The Council
    const hasResources = await theCouncil.allocateResources(
      task.projectId,
      ResourceType.TOKENS,
      1000 // Estimate 1000 tokens per task
    )

    if (!hasResources) {
      console.log(`[Orchestrator] Insufficient resources for task ${task.id}, requesting Council approval`)
      // Task will be retried when resources are available
      throw new Error('Insufficient resources - awaiting Council approval')
    }

    // Update agent status
    await this.updateAgentStatus(task.projectId, task.agentName, AgentStatus.WORKING)

    // Create agent task
    const agentTask: AgentTask = {
      projectId: task.projectId,
      userId: task.userId,
      agentName: task.agentName,
      type: task.type,
      input: task.input,
      status: 'RUNNING',
      createdAt: new Date(),
    }

    // Execute with agent
    const result = await agent.execute(agentTask)

    // Update agent status
    await this.updateAgentStatus(
      task.projectId,
      task.agentName,
      result.success ? AgentStatus.IDLE : AgentStatus.BLOCKED
    )

    return {
      taskId: task.id,
      agentName: task.agentName,
      success: result.success,
      result: result.output,
      tokensUsed: result.tokensUsed,
      executionTime: Date.now() - startTime,
      error: result.error,
    }
  }

  /**
   * Handle successful task completion
   */
  private async handleTaskSuccess(
    task: OrchestrationTask,
    result: OrchestrationResult
  ): Promise<void> {
    // Trigger debate for important decisions
    if (this.shouldDebate(task, result)) {
      await this.initiateDebate(task, result)
    }

    // Manager reviews outputs from other agents
    if (task.agentName !== 'Manager' && result.result) {
      await this.requestManagerReview(task, result)
    }

    // Trigger feedback collection for deployment tasks
    if (task.type === 'CREATE_LANDING_PAGE' && result.result?.deploymentUrl) {
      await feedbackLoop.triggerFeedback(
        task.projectId,
        FeedbackSource.WEBSITE_ANALYTICS,
        {
          deploymentComplete: true,
          deploymentUrl: result.result.deploymentUrl,
          deployedBy: task.agentName,
          deploymentTime: new Date().toISOString(),
        }
      )
      console.log(`[Orchestrator] Triggered feedback for deployment: ${result.result.deploymentUrl}`)
    }

    // Trigger feedback collection for email tasks
    if (task.type === 'CREATE_CAMPAIGN' && result.result?.emailsSent) {
      await feedbackLoop.triggerFeedback(
        task.projectId,
        FeedbackSource.EMAIL_METRICS,
        {
          campaignStarted: true,
          emailsSent: result.result.emailsSent,
          campaignBy: task.agentName,
          campaignTime: new Date().toISOString(),
        }
      )
      console.log(`[Orchestrator] Triggered feedback for email campaign`)
    }

    // Create follow-up tasks based on results
    const followUpTasks = await this.determineFollowUpTasks(task, result)
    for (const followUp of followUpTasks) {
      await this.addTask(followUp)
    }

    // Update task status in database
    await this.updateTaskStatus(task.id, TaskStatus.COMPLETED)

    // Notify other agents if needed
    await this.notifyAgents(task, result)

    // Check if project is complete
    if (task.type === 'CREATE_CAMPAIGN') {
      await this.checkProjectCompletion(task.projectId)
    }
  }

  /**
   * Handle task failure
   */
  private async handleTaskFailure(
    task: OrchestrationTask,
    result: OrchestrationResult
  ): Promise<void> {
    const retryCount = task.retryCount || 0

    if (retryCount < (task.maxRetries || 3)) {
      // Request Manager intervention
      await this.requestManagerIntervention(task, result.error || 'Task failed')

      // Retry with Manager's feedback
      const retryTask = {
        ...task,
        retryCount: retryCount + 1,
      }
      await this.addTask(retryTask)
    } else {
      // Mark as failed after max retries
      await this.updateTaskStatus(task.id, TaskStatus.FAILED)

      // Alert Manager for manual intervention
      await this.alertManager(task.projectId, task, result.error)
    }
  }

  /**
   * Check if task dependencies are met
   */
  private async checkDependencies(task: OrchestrationTask): Promise<boolean> {
    if (!task.dependencies || task.dependencies.length === 0) {
      return true
    }

    for (const depId of task.dependencies) {
      const completed = this.completedTasks.has(depId)
      if (!completed) {
        // Check database for completion
        const dbTask = await db.task.findFirst({
          where: {
            id: depId,
            status: 'completed',
          },
        })
        if (!dbTask) {
          return false
        }
      }
    }

    return true
  }

  /**
   * Request Manager review for an output
   */
  private async requestManagerReview(
    task: OrchestrationTask,
    result: OrchestrationResult
  ): Promise<void> {
    // Find the output created by this task
    const output = await db.output.findFirst({
      where: {
        projectId: task.projectId,
        agentId: {
          in: await this.getAgentIds(task.projectId, task.agentName),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    if (output) {
      // Create review task for Manager
      const reviewTask: OrchestrationTask = {
        id: `review_${task.id}`,
        projectId: task.projectId,
        userId: task.userId,
        agentName: 'Manager',
        type: 'REVIEW_OUTPUT',
        priority: TaskPriority.HIGH,
        dependencies: [task.id],
        input: {
          outputId: output.id,
          originalTask: task,
        },
      }

      await this.addTask(reviewTask)
    }
  }

  /**
   * Determine follow-up tasks based on completion
   */
  private async determineFollowUpTasks(
    task: OrchestrationTask,
    result: OrchestrationResult
  ): Promise<OrchestrationTask[]> {
    const followUpTasks: OrchestrationTask[] = []

    // Strategy completed -> Start development
    if (task.type === 'CREATE_STRATEGY' && result.success) {
      followUpTasks.push({
        id: `task_${Date.now()}_development`,
        projectId: task.projectId,
        userId: task.userId,
        agentName: 'Developer',
        type: 'CREATE_LANDING_PAGE',
        priority: TaskPriority.MEDIUM,
        dependencies: [task.id],
        input: { strategy: result.result },
      })
    }

    // Development completed -> Start marketing
    if (task.type === 'CREATE_LANDING_PAGE' && result.success) {
      followUpTasks.push({
        id: `task_${Date.now()}_marketing`,
        projectId: task.projectId,
        userId: task.userId,
        agentName: 'Marketer',
        type: 'CREATE_CAMPAIGN',
        priority: TaskPriority.MEDIUM,
        dependencies: [task.id],
        input: { product: result.result },
      })
    }

    // Review completed with changes requested -> Reassign
    if (task.type === 'REVIEW_OUTPUT' && result.result?.reassignTo) {
      const originalTask = task.input.originalTask
      followUpTasks.push({
        ...originalTask,
        id: `${originalTask.id}_revision`,
        dependencies: [task.id],
        priority: TaskPriority.HIGH,
        input: {
          ...originalTask.input,
          feedback: result.result.feedback,
          changes: result.result.suggestedChanges,
        },
      })
    }

    return followUpTasks
  }

  /**
   * Request Manager intervention for blocked task
   */
  private async requestManagerIntervention(
    task: OrchestrationTask,
    reason: string
  ): Promise<void> {
    // Create intervention message
    await db.message.create({
      data: {
        projectId: task.projectId,
        senderId: 'system',
        senderName: 'Orchestrator',
        senderRole: 'system',
        content: `Task ${task.type} by ${task.agentName} needs intervention: ${reason}`,
        isIntervention: true,
      },
    })

    // Create Manager task to resolve
    const interventionTask: OrchestrationTask = {
      id: `intervention_${task.id}`,
      projectId: task.projectId,
      userId: task.userId,
      agentName: 'Manager',
      type: 'PROVIDE_FEEDBACK',
      priority: TaskPriority.CRITICAL,
      dependencies: [],
      input: {
        blockedTask: task,
        reason,
      },
    }

    await this.addTask(interventionTask)
  }

  /**
   * Alert Manager about critical issues
   */
  private async alertManager(
    projectId: string,
    task: OrchestrationTask,
    error?: string
  ): Promise<void> {
    await db.message.create({
      data: {
        projectId,
        senderId: 'system',
        senderName: 'Orchestrator',
        senderRole: 'system',
        content: `⚠️ Critical: Task ${task.type} by ${task.agentName} failed after ${task.maxRetries} attempts. Error: ${error}`,
        isIntervention: true,
      },
    })
  }

  /**
   * Notify relevant agents about task completion
   */
  private async notifyAgents(
    task: OrchestrationTask,
    result: OrchestrationResult
  ): Promise<void> {
    // Find dependent agents
    const dependentTasks = await db.task.findMany({
      where: {
        projectId: task.projectId,
        dependsOn: {
          has: task.id,
        },
      },
    })

    for (const depTask of dependentTasks) {
      if (depTask.agentId) {
        await db.message.create({
          data: {
            projectId: task.projectId,
            agentId: depTask.agentId,
            senderId: task.id,
            senderName: task.agentName,
            senderRole: 'agent',
            content: `Task ${task.type} completed. You can now proceed with ${depTask.title}`,
          },
        })
      }
    }
  }

  /**
   * Monitor for new tasks and user interventions
   */
  private async startTaskMonitoring(projectId: string): Promise<void> {
    // Check for user interventions every 10 seconds
    setInterval(async () => {
      const interventions = await db.message.findMany({
        where: {
          projectId,
          isIntervention: true,
          createdAt: {
            gte: new Date(Date.now() - 10000), // Last 10 seconds
          },
        },
      })

      for (const intervention of interventions) {
        await this.handleUserIntervention(projectId, intervention)
      }
    }, 10000)

    // Check Manager health assessment every 30 seconds
    setInterval(async () => {
      const shouldIntervene = await enhancedManagerAgent.shouldIntervene(projectId)
      if (shouldIntervene) {
        await this.addTask({
          id: `health_check_${Date.now()}`,
          projectId,
          userId: 'system',
          agentName: 'Manager',
          type: 'ASSIGN_TASKS',
          priority: TaskPriority.HIGH,
          dependencies: [],
          input: {},
        })
      }
    }, 30000)
  }

  /**
   * Handle user intervention messages
   */
  private async handleUserIntervention(projectId: string, message: Message): Promise<void> {
    // Create high-priority Manager task to address intervention
    await this.addTask({
      id: `user_intervention_${message.id}`,
      projectId,
      userId: message.userId || 'system',
      agentName: 'Manager',
      type: 'PROVIDE_FEEDBACK',
      priority: TaskPriority.CRITICAL,
      dependencies: [],
      input: {
        userMessage: message.content,
        context: 'user_intervention',
      },
    })
  }

  /**
   * Helper methods
   */
  private async updateAgentStatus(
    projectId: string,
    agentName: string,
    status: AgentStatus
  ): Promise<void> {
    await db.agent.updateMany({
      where: {
        projectId,
        name: agentName,
      },
      data: {
        status,
        lastActive: new Date(),
      },
    })
  }

  private async updateTaskStatus(taskId: string, status: TaskStatus): Promise<void> {
    await db.task.updateMany({
      where: {
        id: taskId,
      },
      data: {
        status,
        completedAt: status === TaskStatus.COMPLETED ? new Date() : undefined,
      },
    })
  }

  private async getAgentIds(projectId: string, agentName: string): Promise<string[]> {
    const agents = await db.agent.findMany({
      where: {
        projectId,
        name: agentName,
      },
      select: { id: true },
    })
    return agents.map(a => a.id)
  }

  private getPriorityString(priority: TaskPriority): string {
    const map = {
      [TaskPriority.CRITICAL]: 'critical',
      [TaskPriority.HIGH]: 'high',
      [TaskPriority.MEDIUM]: 'medium',
      [TaskPriority.LOW]: 'low',
    }
    return map[priority]
  }

  /**
   * Get orchestration status
   */
  async getStatus(projectId: string): Promise<any> {
    const jobs = await this.taskQueue.getJobs(['waiting', 'active', 'completed', 'failed'])
    const projectJobs = jobs.filter(job => job.data.projectId === projectId)

    return {
      queued: projectJobs.filter(j => j.opts.delay === undefined).length,
      running: projectJobs.filter(j => j.processedOn !== undefined && !j.finishedOn).length,
      completed: projectJobs.filter(j => j.finishedOn !== undefined).length,
      failed: projectJobs.filter(j => j.failedReason !== undefined).length,
      tasks: projectJobs.map(j => ({
        id: j.data.id,
        agent: j.data.agentName,
        type: j.data.type,
        priority: j.data.priority,
        status: j.finishedOn ? 'completed' : j.processedOn ? 'running' : 'queued',
      })),
    }
  }

  /**
   * Check if project is complete and stop monitoring
   */
  private async checkProjectCompletion(projectId: string): Promise<void> {
    const remainingTasks = await db.task.count({
      where: {
        projectId,
        status: {
          in: ['queued', 'running', 'needs_review'],
        },
      },
    })

    if (remainingTasks === 0) {
      console.log(`[Orchestrator] Project ${projectId} completed, generating final feedback report`)

      // Get final performance summary
      const summary = await feedbackLoop.getPerformanceSummary(projectId)

      // Store summary in project metadata
      const currentProject = await db.project.findUnique({ where: { id: projectId } })
      const existingMetadata = currentProject?.metadata && typeof currentProject.metadata === 'string'
        ? JSON.parse(currentProject.metadata)
        : (currentProject?.metadata as object || {})

      await db.project.update({
        where: { id: projectId },
        data: {
          status: 'completed',
          completedAt: new Date(),
          metadata: {
            ...existingMetadata,
            performanceSummary: summary,
          },
        },
      })

      // Stop feedback monitoring
      feedbackLoop.stopMonitoring()
      console.log(`[Orchestrator] Stopped feedback monitoring for completed project ${projectId}`)

      // Adjourn The Council
      await theCouncil.adjourn(projectId)
      console.log(`[Orchestrator] The Council has adjourned for project ${projectId}`)
    }
  }

  /**
   * Get feedback summary for a project
   */
  async getProjectFeedback(projectId: string): Promise<any> {
    return feedbackLoop.getPerformanceSummary(projectId)
  }

  /**
   * Manually trigger feedback collection
   */
  async triggerFeedbackCollection(projectId: string): Promise<void> {
    await feedbackLoop.collectFeedback(projectId)
  }

  /**
   * Check if a task outcome should be debated
   */
  private shouldDebate(task: OrchestrationTask, result: OrchestrationResult): boolean {
    // Debate critical decisions
    const debatableTypes = [
      'CREATE_STRATEGY',
      'CREATE_LANDING_PAGE',
      'CREATE_CAMPAIGN',
      'RESOURCE_ALLOCATION',
      'PIVOT_DECISION',
    ]

    // Debate if it's a major decision or if confidence is low
    if (debatableTypes.includes(task.type)) {
      // Check if result has low confidence or is controversial
      const confidence = result.result?.confidence || 1.0
      return confidence < 0.7 || task.priority === TaskPriority.CRITICAL
    }

    return false
  }

  /**
   * Initiate a debate for a task outcome
   */
  private async initiateDebate(
    task: OrchestrationTask,
    result: OrchestrationResult
  ): Promise<void> {
    console.log(`[Orchestrator] Initiating debate for ${task.type}`)

    // Map task types to debate types
    const debateTypeMap: Record<string, DebateType> = {
      CREATE_STRATEGY: DebateType.STRATEGY_REVIEW,
      CREATE_LANDING_PAGE: DebateType.DESIGN_DECISION,
      CREATE_CAMPAIGN: DebateType.MARKETING_APPROACH,
      RESOURCE_ALLOCATION: DebateType.RESOURCE_ALLOCATION,
      PIVOT_DECISION: DebateType.RISK_EVALUATION,
    }

    const debateType = debateTypeMap[task.type] || DebateType.QUALITY_ASSESSMENT

    // Formulate debate topic
    const topic = `Review and improve: ${task.type} output from ${task.agentName}`

    // Initiate debate
    const debate = await debateProtocol.initiateDebate(
      task.projectId,
      debateType,
      topic,
      {
        originalTask: task,
        taskResult: result.result,
        agentProposal: task.agentName,
      }
    )

    // Listen for debate conclusion
    debateProtocol.once('debate:concluded', async (concludedDebate) => {
      if (concludedDebate.id === debate.id) {
        await this.handleDebateOutcome(task, concludedDebate)
      }
    })
  }

  /**
   * Handle the outcome of a debate
   */
  private async handleDebateOutcome(task: OrchestrationTask, debate: any): Promise<void> {
    console.log(`[Orchestrator] Processing debate outcome for ${task.type}`)

    const outcome = debate.outcome

    if (!outcome) return

    // Process based on decision
    if (outcome.decision.includes('Approved')) {
      // Continue with original plan
      console.log(`[Orchestrator] Debate approved ${task.type}, continuing`)

      // Store improved version if provided
      if (outcome.actionItems.includes('implement improvements')) {
        await this.requestAgentRevision(task, outcome)
      }
    } else if (outcome.decision.includes('Rejected')) {
      // Request alternative approach
      console.log(`[Orchestrator] Debate rejected ${task.type}, requesting alternative`)

      const alternativeTask: OrchestrationTask = {
        ...task,
        id: `${task.id}_alternative`,
        input: {
          ...task.input,
          previousAttempt: task,
          debateFeedback: outcome.minorityOpinions,
        },
      }

      await this.addTask(alternativeTask)
    } else {
      // Deferred - gather more information
      console.log(`[Orchestrator] Debate deferred ${task.type}, gathering more info`)

      const researchTask: OrchestrationTask = {
        id: `research_${task.id}`,
        projectId: task.projectId,
        userId: task.userId,
        agentName: 'Manager',
        type: 'GATHER_INFORMATION',
        priority: TaskPriority.HIGH,
        dependencies: [],
        input: {
          originalTask: task,
          informationNeeded: outcome.actionItems,
        },
      }

      await this.addTask(researchTask)
    }

    // Store debate outcome in project history
    await db.auditLogEntry.create({
      data: {
        projectId: task.projectId,
        agentName: 'Orchestrator',
        action: 'DEBATE_PROCESSED',
        type: 'info',
        details: JSON.stringify({
          taskId: task.id,
          taskType: task.type,
          debateOutcome: outcome.decision,
          consensus: outcome.consensus,
          confidence: outcome.confidence,
        }),
      },
    })
  }

  /**
   * Request agent to revise based on debate feedback
   */
  private async requestAgentRevision(
    task: OrchestrationTask,
    outcome: any
  ): Promise<void> {
    const revisionTask: OrchestrationTask = {
      ...task,
      id: `${task.id}_revision`,
      priority: TaskPriority.HIGH,
      input: {
        ...task.input,
        debateFeedback: outcome.actionItems,
        improvementSuggestions: outcome.lessonsLearned,
      },
    }

    await this.addTask(revisionTask)
  }

  /**
   * Trigger a debate manually
   */
  async triggerDebate(
    projectId: string,
    topic: string,
    type: DebateType = DebateType.STRATEGY_REVIEW
  ): Promise<void> {
    await debateProtocol.initiateDebate(projectId, type, topic, {
      manualTrigger: true,
      requestedBy: 'user',
    })
  }

  /**
   * Get debate history for a project
   */
  async getDebateHistory(projectId: string): Promise<any> {
    return debateProtocol.getDebateHistory(projectId)
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    await this.taskQueue.close()
    feedbackLoop.stopMonitoring()
  }
}

// Export singleton instance
export const intelligentOrchestrator = new IntelligentOrchestrator()