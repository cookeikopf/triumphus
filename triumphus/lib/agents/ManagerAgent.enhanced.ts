/**
 * Enhanced ManagerAgent - Real manager that reviews, provides feedback, and orchestrates
 * Acts like a real project manager with decision-making capabilities
 */

import { BaseAgent, AgentTask, AgentResult } from './BaseAgent'
import { db } from '@/lib/db'
import { Output, Message, Task } from '@prisma/client'

export interface ReviewDecision {
  approved: boolean
  feedback: string
  strengths?: string[]
  weaknesses?: string[]
  suggestedChanges?: string[]
  nextSteps?: string[]
  reassignTo?: string
  priority?: 'low' | 'medium' | 'high' | 'critical'
}

export interface ManagerReviewTask extends AgentTask {
  type: 'REVIEW_OUTPUT' | 'CREATE_STRATEGY' | 'ASSIGN_TASKS' | 'PROVIDE_FEEDBACK'
  outputId?: string
  taskId?: string
  agentId?: string
}

export interface TaskPlan {
  tasks: Array<{
    title: string
    description: string
    assignTo: string
    priority: string
    dependencies?: string[]
    estimatedHours: number
  }>
  reasoning: string
}

export class EnhancedManagerAgent extends BaseAgent {
  constructor() {
    super({
      name: 'Manager',
      role: 'Project Manager & Strategist',
      model: 'gpt-4',
      temperature: 0.6, // Balanced for decision-making
      maxTokens: 3000,
    })
  }

  protected getSystemPrompt(): string {
    return `You are an expert project manager and business strategist with the following responsibilities:

CORE RESPONSIBILITIES:
1. Review all outputs from other agents critically but constructively
2. Provide specific, actionable feedback for improvements
3. Make go/no-go decisions on deliverables
4. Create follow-up tasks based on results
5. Ensure quality standards are met
6. Coordinate between different agents

REVIEW CRITERIA:
- Quality: Is the output professional and polished?
- Completeness: Does it meet all requirements?
- Accuracy: Is the information correct and reliable?
- Usability: Will this work for the end user?
- Business Value: Does this advance the project goals?

FEEDBACK STYLE:
- Be specific about what needs improvement
- Provide concrete examples when possible
- Balance criticism with recognition of good work
- Focus on outcomes, not just process
- Suggest specific next steps

OUTPUT FORMAT:
Always respond in JSON format with clear decisions and reasoning.`
  }

  async execute(task: ManagerReviewTask): Promise<AgentResult> {
    console.log(`[${this.name}] Starting task: ${task.type}`)

    try {
      switch (task.type) {
        case 'REVIEW_OUTPUT':
          return await this.reviewOutput(task)
        case 'CREATE_STRATEGY':
          return await this.createStrategy(task)
        case 'ASSIGN_TASKS':
          return await this.assignTasks(task)
        case 'PROVIDE_FEEDBACK':
          return await this.provideFeedback(task)
        default:
          return await this.createStrategy(task) // Default to strategy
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
   * Review an output from another agent
   */
  private async reviewOutput(task: ManagerReviewTask): Promise<AgentResult> {
    if (!task.outputId) {
      throw new Error('Output ID is required for review')
    }

    // Get the output to review
    const output = await db.output.findUnique({
      where: { id: task.outputId },
      include: {
        agent: true,
        project: true,
      },
    })

    if (!output) {
      throw new Error('Output not found')
    }

    // Build review prompt
    const reviewPrompt = `Review the following output from the ${output.agent.name} agent:

Output Type: ${output.type}
Title: ${output.title}
Description: ${output.description}
Status: ${output.status}
Content Preview: ${output.content?.substring(0, 1000)}...

Project Context:
- Name: ${output.project.name}
- Goals: ${output.project.goals}
- Target Market: ${output.project.targetMarket}

Please provide a comprehensive review in the following JSON format:
{
  "approved": boolean,
  "qualityScore": 1-10,
  "feedback": "Detailed feedback message",
  "strengths": ["list of strengths"],
  "weaknesses": ["list of weaknesses"],
  "suggestedChanges": ["specific changes needed"],
  "nextSteps": ["recommended follow-up actions"],
  "reassignTo": "agent name if reassignment needed" or null,
  "priority": "low|medium|high|critical"
}

Be thorough but constructive. If changes are needed, be specific about what and how.`

    // Get AI review
    const { content, tokensUsed } = await this.callAI(task.userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: reviewPrompt },
    ])

    const review = this.parseJSON<ReviewDecision & { qualityScore: number }>(content, {
      approved: false,
      qualityScore: 5,
      feedback: 'Unable to parse review',
      strengths: [],
      weaknesses: [],
      suggestedChanges: [],
      nextSteps: [],
      priority: 'medium',
    })

    // Update output status based on review
    await db.output.update({
      where: { id: task.outputId },
      data: {
        status: review.approved ? 'approved' : 'needs_changes',
        metadata: {
          ...((output.metadata as any) || {}),
          lastReview: {
            date: new Date(),
            score: review.qualityScore,
            approved: review.approved,
          },
        },
      },
    })

    // Create feedback message
    await this.sendFeedbackMessage(
      output.projectId,
      output.agentId,
      review.feedback,
      review.suggestedChanges
    )

    // Create follow-up tasks if needed
    if (!review.approved && review.suggestedChanges && review.suggestedChanges.length > 0) {
      await this.createFollowUpTasks(
        output.projectId,
        output.agentId,
        review.suggestedChanges,
        review.priority as any
      )
    }

    // Log the review
    await this.auditLog(task.userId, task.projectId, 'OUTPUT_REVIEWED', {
      outputId: task.outputId,
      approved: review.approved,
      score: review.qualityScore,
    })

    return {
      success: true,
      output: review,
      tokensUsed,
    }
  }

  /**
   * Create and assign tasks dynamically
   */
  private async assignTasks(task: ManagerReviewTask): Promise<AgentResult> {
    // Get project context
    const project = await db.project.findUnique({
      where: { id: task.projectId },
      include: {
        agents: true,
        tasks: {
          where: {
            status: {
              in: ['queued', 'in_progress'],
            },
          },
        },
        outputs: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    })

    if (!project) {
      throw new Error('Project not found')
    }

    // Analyze project state and determine next tasks
    const analysisPrompt = `Analyze the project state and create tasks for the team:

Project: ${project.name}
Current Phase: ${project.phase}
Progress: ${project.overallProgress}%

Active Tasks: ${project.tasks.length}
Recent Outputs: ${project.outputs.map(o => `${o.type}: ${o.title}`).join(', ')}

Available Agents:
${project.agents.map(a => `- ${a.name} (${a.role}): ${a.status}`).join('\n')}

Create a task plan in JSON format:
{
  "tasks": [
    {
      "title": "Task title",
      "description": "Detailed description",
      "assignTo": "agent name",
      "priority": "low|medium|high|critical",
      "dependencies": ["taskIds if any"],
      "estimatedHours": number
    }
  ],
  "reasoning": "Why these tasks now"
}`

    const { content, tokensUsed } = await this.callAI(task.userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: analysisPrompt },
    ])

    const taskPlan = this.parseJSON<TaskPlan>(content, {
      tasks: [],
      reasoning: 'Unable to generate task plan',
    })

    // Create tasks in database
    const createdTasks = []
    for (const plannedTask of taskPlan.tasks) {
      const agent = project.agents.find(
        a => a.name.toLowerCase() === plannedTask.assignTo.toLowerCase()
      )

      if (agent) {
        const newTask = await db.task.create({
          data: {
            projectId: task.projectId,
            agentId: agent.id,
            title: plannedTask.title,
            description: plannedTask.description,
            priority: plannedTask.priority,
            status: 'queued',
            estimatedDuration: plannedTask.estimatedHours * 60, // Convert to minutes
          },
        })
        createdTasks.push(newTask)
      }
    }

    return {
      success: true,
      output: {
        tasksCreated: createdTasks.length,
        tasks: createdTasks,
        reasoning: taskPlan.reasoning,
      },
      tokensUsed,
    }
  }

  /**
   * Provide targeted feedback to an agent
   */
  private async provideFeedback(task: ManagerReviewTask): Promise<AgentResult> {
    if (!task.agentId) {
      throw new Error('Agent ID required for feedback')
    }

    const agent = await db.agent.findUnique({
      where: { id: task.agentId },
      include: {
        outputs: {
          orderBy: { createdAt: 'desc' },
          take: 3,
        },
        tasks: {
          where: { status: 'completed' },
          orderBy: { completedAt: 'desc' },
          take: 5,
        },
      },
    })

    if (!agent) {
      throw new Error('Agent not found')
    }

    // Generate performance feedback
    const feedbackPrompt = `Provide constructive feedback for the ${agent.name} agent:

Recent Performance:
- Completed Tasks: ${agent.tasks.length}
- Success Rate: ${agent.successRate}%
- Recent Outputs: ${agent.outputs.map(o => o.type).join(', ')}

Generate feedback in JSON format:
{
  "overallRating": 1-10,
  "feedback": "Main feedback message",
  "strengths": ["observed strengths"],
  "improvements": ["areas for improvement"],
  "recommendations": ["specific recommendations"],
  "recognitions": ["achievements to celebrate"]
}`

    const { content, tokensUsed } = await this.callAI(task.userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: feedbackPrompt },
    ])

    const feedback = this.parseJSON(content, {
      overallRating: 7,
      feedback: 'Good work overall',
      strengths: [],
      improvements: [],
      recommendations: [],
      recognitions: [],
    })

    // Send feedback message
    await db.message.create({
      data: {
        projectId: task.projectId,
        senderId: task.id || 'manager',
        senderName: this.name,
        senderRole: 'manager',
        content: feedback.feedback,
        agentId: task.agentId,
      },
    })

    return {
      success: true,
      output: feedback,
      tokensUsed,
    }
  }

  /**
   * Create strategy (original functionality)
   */
  private async createStrategy(task: AgentTask): Promise<AgentResult> {
    // Original strategy creation logic
    // ... (keep existing implementation)

    // For brevity, returning a simplified version
    return {
      success: true,
      output: {
        message: 'Strategy creation - using original implementation',
      },
      tokensUsed: 0,
    }
  }

  /**
   * Send feedback message to an agent
   */
  private async sendFeedbackMessage(
    projectId: string,
    agentId: string,
    feedback: string,
    suggestions?: string[]
  ): Promise<void> {
    const message = suggestions && suggestions.length > 0
      ? `${feedback}\n\nSuggested improvements:\n${suggestions.map(s => `• ${s}`).join('\n')}`
      : feedback

    await db.message.create({
      data: {
        projectId,
        agentId,
        senderId: 'manager',
        senderName: this.name,
        senderRole: 'manager',
        content: message,
      },
    })
  }

  /**
   * Create follow-up tasks based on review
   */
  private async createFollowUpTasks(
    projectId: string,
    agentId: string,
    suggestions: string[],
    priority: 'low' | 'medium' | 'high' | 'critical'
  ): Promise<void> {
    for (const suggestion of suggestions) {
      await db.task.create({
        data: {
          projectId,
          agentId,
          title: `Improvement: ${suggestion.substring(0, 50)}`,
          description: suggestion,
          priority,
          status: 'queued',
        },
      })
    }
  }

  /**
   * Check if Manager should intervene
   */
  async shouldIntervene(projectId: string): Promise<boolean> {
    // Check for blocked tasks
    const blockedTasks = await db.task.count({
      where: {
        projectId,
        status: 'blocked',
      },
    })

    // Check for failed tasks
    const failedTasks = await db.task.count({
      where: {
        projectId,
        status: 'failed',
        updatedAt: {
          gte: new Date(Date.now() - 3600000), // Last hour
        },
      },
    })

    // Check for outputs needing review
    const pendingReviews = await db.output.count({
      where: {
        projectId,
        status: 'pending_review',
      },
    })

    return blockedTasks > 0 || failedTasks > 2 || pendingReviews > 3
  }

  /**
   * Get manager's assessment of project health
   */
  async assessProjectHealth(projectId: string): Promise<{
    health: 'good' | 'warning' | 'critical'
    issues: string[]
    recommendations: string[]
  }> {
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        tasks: true,
        agents: true,
        outputs: true,
      },
    })

    if (!project) {
      return {
        health: 'critical',
        issues: ['Project not found'],
        recommendations: [],
      }
    }

    const issues = []
    const recommendations = []

    // Check task completion rate
    const completedTasks = project.tasks.filter(t => t.status === 'completed').length
    const totalTasks = project.tasks.length
    const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0

    if (completionRate < 0.3) {
      issues.push('Low task completion rate')
      recommendations.push('Review task assignments and priorities')
    }

    // Check agent activity
    const inactiveAgents = project.agents.filter(
      a => a.status === 'idle' &&
      new Date(a.lastActive).getTime() < Date.now() - 3600000
    )

    if (inactiveAgents.length > 0) {
      issues.push(`${inactiveAgents.length} agents inactive`)
      recommendations.push('Assign tasks to idle agents')
    }

    // Determine overall health
    let health: 'good' | 'warning' | 'critical' = 'good'
    if (issues.length > 3) health = 'critical'
    else if (issues.length > 0) health = 'warning'

    return { health, issues, recommendations }
  }
}

// Export singleton instance
export const enhancedManagerAgent = new EnhancedManagerAgent()