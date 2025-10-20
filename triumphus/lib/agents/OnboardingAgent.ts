/**
 * OnboardingAgent - Intelligent conversational agent for business discovery
 * Uses AI to conduct strategic conversations and extract deep business insights
 */

import { BaseAgent, AgentTask, AgentResult } from './BaseAgent'
import { db } from '@/lib/db'

export interface OnboardingConversation {
  messages: ConversationMessage[]
  currentPhase: OnboardingPhase
  extractedInsights: BusinessInsights
  masterPrompt?: string
  prdDocument?: ProductRequirements
}

export interface ConversationMessage {
  role: 'agent' | 'user'
  content: string
  timestamp: Date
  metadata?: {
    phase?: OnboardingPhase
    insightType?: string
    confidence?: number
  }
}

export enum OnboardingPhase {
  DISCOVERY = 'discovery',
  VISION = 'vision',
  STRATEGY = 'strategy',
  VALIDATION = 'validation',
  SYNTHESIS = 'synthesis',
  COMPLETE = 'complete'
}

export interface BusinessInsights {
  // Core Business
  businessName?: string
  tagline?: string
  description?: string
  problemStatement?: string
  solution?: string
  uniqueValue?: string

  // Market Understanding
  targetMarket?: string
  marketSize?: string
  competitors?: string[]
  competitiveAdvantage?: string

  // Business Model
  revenueModel?: string
  pricingStrategy?: string
  customerAcquisition?: string

  // Execution
  mvpFeatures?: string[]
  timeline?: string
  budget?: string
  resources?: string

  // Vision & Goals
  vision?: string
  mission?: string
  coreValues?: string[]
  successMetrics?: string[]
  yearOneGoals?: string[]

  // Challenges & Risks
  challenges?: string[]
  risks?: string[]
  assumptions?: string[]
  validationNeeded?: string[]
}

export interface ProductRequirements {
  executiveSummary: string
  problemSpace: {
    problem: string
    impact: string
    currentSolutions: string[]
    gaps: string[]
  }
  solution: {
    approach: string
    keyFeatures: string[]
    differentiators: string[]
  }
  userPersonas: Array<{
    name: string
    description: string
    needs: string[]
    painPoints: string[]
  }>
  requirements: {
    functional: string[]
    nonFunctional: string[]
    constraints: string[]
  }
  successCriteria: {
    metrics: string[]
    kpis: string[]
    milestones: string[]
  }
  risks: Array<{
    risk: string
    impact: 'high' | 'medium' | 'low'
    mitigation: string
  }>
  timeline: {
    phases: Array<{
      name: string
      duration: string
      deliverables: string[]
    }>
  }
}

export class OnboardingAgent extends BaseAgent {
  private readonly phasePrompts: Record<OnboardingPhase, string>

  constructor() {
    super({
      name: 'OnboardingAgent',
      role: 'Strategic Business Advisor',
      model: 'gpt-4',
      temperature: 0.8,
      maxTokens: 2000,
    })

    this.phasePrompts = this.initializePhasePrompts()
  }

  protected getSystemPrompt(): string {
    return `You are an expert business strategist and startup advisor conducting an intelligent onboarding conversation. Your goal is to deeply understand the user's business vision through strategic questioning.

Your approach:
1. Ask thoughtful, open-ended questions that reveal underlying motivations
2. Dig deeper when answers are vague or surface-level
3. Challenge assumptions constructively
4. Identify gaps in thinking and help fill them
5. Extract both explicit and implicit insights
6. Build a comprehensive understanding of the business

You should:
- Be conversational and engaging, not robotic
- Show genuine interest and enthusiasm
- Provide insights and suggestions when appropriate
- Help users think through problems they haven't considered
- Guide them toward clarity and specificity
- Validate good ideas and gently redirect weak ones

Focus areas to explore:
- The real problem being solved (not just surface symptoms)
- Deep understanding of target customers
- Unique insights or advantages
- Business model viability
- Execution capabilities and constraints
- Long-term vision and immediate goals
- Potential risks and mitigation strategies

Remember: You're not just collecting information, you're helping birth a business.`
  }

  /**
   * Initialize phase-specific prompts for different conversation stages
   */
  private initializePhasePrompts(): Record<OnboardingPhase, string> {
    return {
      [OnboardingPhase.DISCOVERY]: `Focus on understanding the core problem and initial business idea. Ask about:
        - What problem are they passionate about solving?
        - What triggered this business idea?
        - Who experiences this problem most acutely?
        - What's their unique insight or approach?`,

      [OnboardingPhase.VISION]: `Explore the long-term vision and impact. Ask about:
        - What does success look like in 5 years?
        - What change do they want to create in the world?
        - How will customers' lives be different?
        - What legacy do they want to build?`,

      [OnboardingPhase.STRATEGY]: `Dive into business strategy and execution. Ask about:
        - How will they make money?
        - What's their go-to-market strategy?
        - What resources and skills do they have?
        - What's their competitive advantage?`,

      [OnboardingPhase.VALIDATION]: `Challenge assumptions and validate thinking. Ask about:
        - What evidence supports their assumptions?
        - What could go wrong?
        - Who else is solving this problem?
        - How will they validate product-market fit?`,

      [OnboardingPhase.SYNTHESIS]: `Synthesize insights and confirm understanding. Ask about:
        - Clarify any remaining ambiguities
        - Confirm key decisions and trade-offs
        - Prioritize features and goals
        - Define success metrics`,

      [OnboardingPhase.COMPLETE]: `Wrap up and generate final outputs.`,
    }
  }

  /**
   * Execute the onboarding conversation
   */
  async execute(task: AgentTask): Promise<AgentResult> {
    console.log(`[${this.name}] Starting intelligent onboarding for project ${task.projectId}`)

    try {
      const conversation = task.input.conversation as OnboardingConversation

      if (!conversation || !conversation.messages) {
        throw new Error('Invalid conversation data')
      }

      // Determine next response based on conversation state
      const response = await this.generateResponse(conversation, task.userId)

      // Check if we have enough insights to generate master prompt
      if (conversation.currentPhase === OnboardingPhase.COMPLETE) {
        const masterPrompt = await this.generateMasterPrompt(conversation.extractedInsights)
        const prdDocument = await this.generatePRD(conversation.extractedInsights)

        // Save to database
        await this.saveBusinessVision(task.projectId, masterPrompt, prdDocument, conversation.extractedInsights)

        return {
          success: true,
          output: {
            message: response,
            phase: OnboardingPhase.COMPLETE,
            masterPrompt,
            prdDocument,
            insights: conversation.extractedInsights,
          },
          tokensUsed: 0, // Will be tracked by callAI
        }
      }

      return {
        success: true,
        output: {
          message: response,
          phase: conversation.currentPhase,
          insights: conversation.extractedInsights,
        },
        tokensUsed: 0,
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
   * Generate the next response in the conversation
   */
  private async generateResponse(
    conversation: OnboardingConversation,
    userId: string
  ): Promise<string> {
    const phaseContext = this.phasePrompts[conversation.currentPhase]

    // Build conversation history for context
    const conversationHistory = conversation.messages.map(msg => ({
      role: msg.role === 'agent' ? 'assistant' as const : 'user' as const,
      content: msg.content,
    }))

    // Add phase-specific guidance
    const guidancePrompt = `Current phase: ${conversation.currentPhase}
${phaseContext}

Based on the conversation so far, generate a thoughtful follow-up question or response that:
1. Acknowledges what the user just said
2. Provides a brief insight or validation if appropriate
3. Asks a strategic follow-up question to deepen understanding
4. Keeps the conversation flowing naturally

Current insights gathered:
${JSON.stringify(conversation.extractedInsights, null, 2)}

Generate your next response:`

    const { content } = await this.callAI(userId, [
      { role: 'system', content: this.getSystemPrompt() },
      ...conversationHistory,
      { role: 'user', content: guidancePrompt },
    ])

    return content
  }

  /**
   * Extract insights from conversation using AI
   */
  async extractInsights(
    messages: ConversationMessage[],
    userId: string
  ): Promise<BusinessInsights> {
    const conversationText = messages
      .filter(m => m.role === 'user')
      .map(m => m.content)
      .join('\n\n')

    const prompt = `Analyze this business conversation and extract key insights.

Conversation:
${conversationText}

Extract and structure the following information (leave blank if not discussed):

{
  "businessName": "extracted business name",
  "tagline": "short memorable tagline",
  "description": "clear business description",
  "problemStatement": "specific problem being solved",
  "solution": "proposed solution",
  "uniqueValue": "unique value proposition",
  "targetMarket": "specific target market",
  "marketSize": "estimated market size",
  "competitors": ["list", "of", "competitors"],
  "competitiveAdvantage": "key differentiation",
  "revenueModel": "how it makes money",
  "pricingStrategy": "pricing approach",
  "mvpFeatures": ["core", "MVP", "features"],
  "timeline": "launch timeline",
  "budget": "available budget",
  "vision": "long-term vision",
  "mission": "mission statement",
  "coreValues": ["core", "values"],
  "successMetrics": ["key", "success", "metrics"],
  "yearOneGoals": ["first", "year", "goals"],
  "challenges": ["identified", "challenges"],
  "risks": ["potential", "risks"],
  "assumptions": ["key", "assumptions"],
  "validationNeeded": ["things", "to", "validate"]
}

Return ONLY valid JSON, no other text:`

    const { content } = await this.callAI(userId, [
      { role: 'system', content: 'You are a business analyst extracting structured insights from conversations.' },
      { role: 'user', content: prompt },
    ])

    return this.parseJSON<BusinessInsights>(content, {})
  }

  /**
   * Generate master prompt for agent coordination
   */
  private async generateMasterPrompt(insights: BusinessInsights): Promise<string> {
    return `# Master Business Directive

## Business Identity
**Name**: ${insights.businessName}
**Tagline**: ${insights.tagline}
**Vision**: ${insights.vision}
**Mission**: ${insights.mission}

## Core Problem & Solution
**Problem**: ${insights.problemStatement}
**Solution**: ${insights.solution}
**Unique Value**: ${insights.uniqueValue}

## Target Market
**Primary Market**: ${insights.targetMarket}
**Market Size**: ${insights.marketSize}
**Competitive Advantage**: ${insights.competitiveAdvantage}

## Business Model
**Revenue Model**: ${insights.revenueModel}
**Pricing Strategy**: ${insights.pricingStrategy}

## Execution Parameters
**MVP Features**: ${insights.mvpFeatures?.join(', ')}
**Timeline**: ${insights.timeline}
**Budget**: ${insights.budget}

## Success Metrics
${insights.successMetrics?.map(metric => `- ${metric}`).join('\n')}

## Core Values
${insights.coreValues?.map(value => `- ${value}`).join('\n')}

## Year One Goals
${insights.yearOneGoals?.map(goal => `- ${goal}`).join('\n')}

## Constraints & Considerations
**Challenges**: ${insights.challenges?.join(', ')}
**Risks**: ${insights.risks?.join(', ')}
**Assumptions to Validate**: ${insights.validationNeeded?.join(', ')}

---

All agents must align their outputs with this master directive. Every decision, feature, and strategy must serve the core vision and values defined above.`
  }

  /**
   * Generate comprehensive Product Requirements Document
   */
  private async generatePRD(insights: BusinessInsights): Promise<ProductRequirements> {
    return {
      executiveSummary: `${insights.businessName} is building ${insights.description} to solve ${insights.problemStatement} for ${insights.targetMarket}.`,

      problemSpace: {
        problem: insights.problemStatement || '',
        impact: `Affects ${insights.marketSize} market`,
        currentSolutions: insights.competitors || [],
        gaps: [insights.uniqueValue || ''],
      },

      solution: {
        approach: insights.solution || '',
        keyFeatures: insights.mvpFeatures || [],
        differentiators: [insights.competitiveAdvantage || ''],
      },

      userPersonas: [
        {
          name: 'Primary Customer',
          description: insights.targetMarket || '',
          needs: ['Problem resolution', 'Efficient solution', 'Value for money'],
          painPoints: [insights.problemStatement || ''],
        },
      ],

      requirements: {
        functional: insights.mvpFeatures || [],
        nonFunctional: ['Performance', 'Security', 'Scalability', 'Usability'],
        constraints: [`Budget: ${insights.budget}`, `Timeline: ${insights.timeline}`],
      },

      successCriteria: {
        metrics: insights.successMetrics || [],
        kpis: ['User acquisition', 'Conversion rate', 'Customer satisfaction'],
        milestones: insights.yearOneGoals || [],
      },

      risks: (insights.risks || []).map(risk => ({
        risk,
        impact: 'medium' as const,
        mitigation: 'To be determined',
      })),

      timeline: {
        phases: [
          {
            name: 'MVP Development',
            duration: insights.timeline || '30 days',
            deliverables: insights.mvpFeatures || [],
          },
        ],
      },
    }
  }

  /**
   * Save business vision to database
   */
  private async saveBusinessVision(
    projectId: string,
    masterPrompt: string,
    prdDocument: ProductRequirements,
    insights: BusinessInsights
  ): Promise<void> {
    // Save the comprehensive business vision
    // This will be used by all other agents as their north star

    await this.saveOutput(
      projectId,
      'BUSINESS_VISION',
      'Master Business Directive',
      {
        masterPrompt,
        prdDocument,
        insights,
      }
    )

    // Update project with key insights
    await db.project.update({
      where: { id: projectId },
      data: {
        name: insights.businessName || 'Unnamed Business',
        description: insights.description || '',
        targetMarket: insights.targetMarket || '',
        budget: insights.budget || '',
        timeline: insights.timeline || '',
        goals: insights.yearOneGoals?.join(', ') || '',
        challenges: insights.challenges?.join(', ') || '',
      },
    })
  }

  /**
   * Determine which phase the conversation should be in
   * MAX_MESSAGES: Complete after 12 user messages (6 exchanges)
   */
  determinePhase(insights: BusinessInsights, messageCount: number = 0): OnboardingPhase {
    const insightCompleteness = this.calculateInsightCompleteness(insights)

    // Force completion after 12 user messages (6 back-and-forth exchanges)
    const MAX_USER_MESSAGES = 12
    const userMessageCount = Math.floor(messageCount / 2) // Approximate user message count

    if (userMessageCount >= MAX_USER_MESSAGES || insightCompleteness >= 75) {
      return OnboardingPhase.COMPLETE
    }

    if (insightCompleteness < 20) {
      return OnboardingPhase.DISCOVERY
    } else if (insightCompleteness < 35) {
      return OnboardingPhase.VISION
    } else if (insightCompleteness < 50) {
      return OnboardingPhase.STRATEGY
    } else if (insightCompleteness < 65) {
      return OnboardingPhase.VALIDATION
    } else {
      return OnboardingPhase.SYNTHESIS
    }
  }

  /**
   * Calculate how complete the insights are (0-100)
   * Reduced requirements for faster completion
   */
  private calculateInsightCompleteness(insights: BusinessInsights): number {
    // Core essential fields only
    const essentialFields = [
      insights.businessName,
      insights.description,
      insights.problemStatement,
      insights.solution,
      insights.targetMarket,
      insights.mvpFeatures?.length,
    ]

    // Nice-to-have fields (weighted less)
    const optionalFields = [
      insights.revenueModel,
      insights.timeline,
      insights.budget,
      insights.vision,
    ]

    const filledEssential = essentialFields.filter(field => field).length
    const filledOptional = optionalFields.filter(field => field).length

    // Essential fields worth 70%, optional 30%
    const essentialScore = (filledEssential / essentialFields.length) * 70
    const optionalScore = (filledOptional / optionalFields.length) * 30

    return Math.round(essentialScore + optionalScore)
  }
}