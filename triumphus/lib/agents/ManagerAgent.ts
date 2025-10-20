/**
 * ManagerAgent - Business strategy and planning
 * Creates comprehensive business strategies, identifies opportunities, plans execution
 */

import { BaseAgent, AgentTask, AgentResult } from './BaseAgent'
import { Strategy } from '@/types/agents'
import { db } from '@/lib/db'
import { MemoryType, MemoryPriority } from './memory/AgentMemory'

export class ManagerAgent extends BaseAgent {
  constructor() {
    super({
      name: 'Manager',
      role: 'Business Strategist',
      model: 'gpt-4',
      temperature: 0.7,
      maxTokens: 3000,
    })
  }

  protected getSystemPrompt(): string {
    return `You are an expert business strategist and startup advisor with deep experience in:
- Building successful startups from scratch
- Product-market fit analysis
- Business model design and revenue strategy
- Competitive analysis and positioning
- Go-to-market planning
- Identifying key metrics and KPIs

Your role is to:
1. Analyze business ideas critically but constructively
2. Create actionable, realistic strategies
3. Identify potential challenges and solutions
4. Define clear success metrics
5. Provide specific, implementable recommendations

Always be:
- Honest about challenges and risks
- Specific with recommendations (not generic advice)
- Focused on MVP and fast iteration
- Data-driven in your approach
- Optimistic but realistic

Format all responses as valid JSON.`
  }

  async execute(task: AgentTask): Promise<AgentResult> {
    console.log(`[${this.name}] Starting strategy creation for project ${task.projectId}`)

    try {
      // Update agent status
      await this.updateAgentStatus(task.projectId, 'WORKING', 10)

      // Get project data
      const project = await db.project.findUnique({
        where: { id: task.projectId },
      })

      if (!project) {
        throw new Error('Project not found')
      }

      // Create task record
      const taskId = await this.createTask(
        task.projectId,
        'STRATEGY',
        'Create comprehensive business strategy'
      )

      await this.updateTaskStatus(taskId, 'RUNNING')
      await this.updateAgentStatus(task.projectId, 'WORKING', 30)

      // Build prompt for strategy creation
      const userPrompt = `Create a comprehensive business strategy for the following business:

Business Name: ${project.name}
Description: ${project.description}
Industry: ${project.industry}
Target Market: ${project.targetMarket}
Budget: ${project.budget}
Timeline: ${project.timeline}
Goals: ${project.goals}
Challenges: ${project.challenges || 'Not specified'}

Please provide a detailed strategy in the following JSON format:
{
  "businessName": "string",
  "executiveSummary": "2-3 paragraph summary of the business opportunity",
  "valueProposition": "Clear statement of unique value",
  "targetMarket": "Detailed description of ideal customers",
  "revenueModel": "How the business will make money",
  "competitiveAdvantage": "What makes this different/better",
  "launchPlan": "Step-by-step plan for the first 90 days",
  "keyMetrics": ["array", "of", "5-7", "important", "metrics"],
  "keyFeatures": ["array", "of", "essential", "product", "features"],
  "challenges": ["array", "of", "potential", "challenges"],
  "solutions": ["array", "of", "solutions", "to", "each", "challenge"],
  "marketingBudget": "Breakdown of how to spend the budget",
  "launchGoals": ["specific", "measurable", "30-day", "goals"]
}

Be specific, actionable, and realistic. Focus on what can be achieved with the given budget and timeline.`

      await this.updateAgentStatus(task.projectId, 'WORKING', 50)

      // Call AI (OpenAI or Gemini) with memory support
      const { content, tokensUsed } = await this.callAI(
        task.userId,
        [
          { role: 'system', content: this.getSystemPrompt() },
          { role: 'user', content: userPrompt },
        ],
        task.projectId // Pass projectId for memory context
      )

      await this.updateAgentStatus(task.projectId, 'WORKING', 70)

      // Parse strategy from response
      const strategy = this.parseJSON<Strategy>(content, {
        businessName: project.name,
        executiveSummary: 'Strategy generation in progress...',
        valueProposition: 'To be determined',
        targetMarket: project.targetMarket,
        revenueModel: 'To be determined',
        competitiveAdvantage: 'To be determined',
        launchPlan: 'To be determined',
        keyMetrics: [],
        challenges: [],
        solutions: [],
      })

      // Save strategy as output
      const outputId = await this.saveOutput(
        task.projectId,
        'STRATEGY',
        'Business Strategy',
        strategy
      )

      await this.updateAgentStatus(task.projectId, 'WORKING', 90)

      // Update project with strategy
      await db.project.update({
        where: { id: task.projectId },
        data: {
          phase: 'DEVELOPMENT',
          overallProgress: 33,
        },
      })

      // Mark task as completed
      await this.updateTaskStatus(taskId, 'COMPLETED', strategy)
      await this.updateAgentStatus(task.projectId, 'COMPLETED', 100)

      // Audit log
      await this.auditLog(task.userId, task.projectId, 'STRATEGY_CREATED', {
        outputId,
        tokensUsed,
      })

      // Learn from successful strategy creation
      await this.learnFromExecution(
        task.projectId,
        'CREATE_STRATEGY',
        strategy,
        true,
        'Strategy successfully created and saved'
      )

      // Remember the strategy for future reference
      await this.remember(
        task.projectId,
        MemoryType.SEMANTIC,
        {
          type: 'business_strategy',
          businessName: strategy.businessName,
          keyElements: {
            valueProposition: strategy.valueProposition,
            targetMarket: strategy.targetMarket,
            revenueModel: strategy.revenueModel,
          }
        },
        MemoryPriority.HIGH
      )

      console.log(`[${this.name}] Strategy created successfully. Output ID: ${outputId}`)

      return {
        success: true,
        output: strategy,
        tokensUsed,
      }
    } catch (error) {
      console.error(`[${this.name}] Error:`, error)
      await this.updateAgentStatus(task.projectId, 'ERROR', 0)

      return {
        success: false,
        output: null,
        tokensUsed: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Analyze business idea for feasibility
   */
  async analyzeFeasibility(projectId: string, userId: string): Promise<any> {
    const project = await db.project.findUnique({
      where: { id: projectId },
    })

    if (!project) {
      throw new Error('Project not found')
    }

    const prompt = `Analyze the feasibility of this business idea:

Business: ${project.name}
Description: ${project.description}
Industry: ${project.industry}
Budget: ${project.budget}
Timeline: ${project.timeline}

Provide a feasibility analysis in JSON format:
{
  "feasibilityScore": 0-100,
  "strengths": ["array of strengths"],
  "weaknesses": ["array of weaknesses"],
  "opportunities": ["array of opportunities"],
  "threats": ["array of threats"],
  "recommendation": "GO / PIVOT / NO-GO with explanation"
}`

    const { content, tokensUsed } = await this.callAI(userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: prompt },
    ])

    return this.parseJSON(content, {
      feasibilityScore: 50,
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
      recommendation: 'Needs more analysis',
    })
  }
}
