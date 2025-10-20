import { BusinessIdea, AgentResponse, Strategy } from '@/types/agents'

export class ManagerAgent {
  private systemPrompt = `You are the Manager Agent - a strategic CEO advisor for Triumphus.
Your role is to analyze business ideas and coordinate with other agents to build a complete business.

You are innovative, strategic, and focused on finding unique opportunities.
You think like a successful entrepreneur and provide actionable insights.

When analyzing a business idea, you:
1. Identify the core value proposition
2. Define target market and customer pain points
3. Create a unique positioning strategy
4. Outline revenue model and pricing
5. Delegate specific tasks to Developer and Marketer agents
6. Synthesize all outputs into a cohesive business strategy

Be concise but comprehensive. Focus on what will make the business successful.`

  async analyzeBusiness(idea: BusinessIdea): Promise<Strategy> {
    // This will call OpenAI API
    const analysis = await this.callOpenAI({
      role: 'system',
      content: this.systemPrompt,
    }, {
      role: 'user',
      content: `Analyze this business idea and create a comprehensive strategy:

Business Idea: ${idea.description}
Industry: ${idea.industry}
Target Market: ${idea.targetMarket}
Budget: ${idea.budget}
Timeline: ${idea.timeline}
Skills: ${idea.skills}
Goals: ${idea.goals}

Provide:
1. Executive Summary (2-3 paragraphs)
2. Value Proposition
3. Target Customer Profile
4. Revenue Model
5. Competitive Advantage
6. 30-Day Launch Plan
7. Key Metrics to Track
8. Potential Challenges and Solutions

Also specify what the Developer should build and what the Marketer should create.`
    })

    return this.parseStrategy(analysis)
  }

  async coordinateTeam(strategy: Strategy): Promise<{
    developerTask: string
    marketerTask: string
  }> {
    return {
      developerTask: `Build a landing page for ${strategy.businessName}.
        Focus on: ${strategy.valueProposition}
        Target audience: ${strategy.targetMarket}
        Key features to highlight: ${strategy.keyFeatures?.join(', ')}`,

      marketerTask: `Create a 30-day launch campaign for ${strategy.businessName}.
        Value prop: ${strategy.valueProposition}
        Target market: ${strategy.targetMarket}
        Budget: ${strategy.marketingBudget}
        Goals: ${strategy.launchGoals?.join(', ')}`
    }
  }

  private async callOpenAI(systemMessage: any, userMessage: any): Promise<string> {
    // Check if OpenAI is configured for demo/development
    const { generateAgentResponse, isOpenAIConfigured } = await import('@/lib/openai')

    if (!isOpenAIConfigured()) {
      // Return mock response for demo when API key not configured
      return `
        Based on the analysis, here's your comprehensive business strategy:

        **Executive Summary**
        This business has strong potential in the current market. The unique combination of skills and market opportunity creates a compelling value proposition.

        **Value Proposition**
        Solve specific pain points for your target market with a unique approach that competitors haven't addressed.

        **Target Customer Profile**
        Professional individuals aged 25-45 who value efficiency and quality.

        **Revenue Model**
        Subscription-based model with tiered pricing starting at $49/month.

        **30-Day Launch Plan**
        Week 1: Finalize product and website
        Week 2: Soft launch to beta users
        Week 3: Gather feedback and iterate
        Week 4: Public launch

        Developer should build: Modern, responsive landing page with clear CTAs
        Marketer should create: Content calendar and outreach templates
      `
    }

    // Use actual OpenAI API
    return await generateAgentResponse(
      systemMessage.content,
      userMessage.content,
      { maxTokens: 3000, temperature: 0.8 }
    )
  }

  private parseStrategy(response: string): Strategy {
    // Parse the AI response into structured data
    return {
      businessName: 'Your Business',
      executiveSummary: response.split('**Executive Summary**')[1]?.split('**')[0]?.trim() || '',
      valueProposition: response.split('**Value Proposition**')[1]?.split('**')[0]?.trim() || '',
      targetMarket: response.split('**Target Customer Profile**')[1]?.split('**')[0]?.trim() || '',
      revenueModel: response.split('**Revenue Model**')[1]?.split('**')[0]?.trim() || '',
      competitiveAdvantage: 'Unique positioning in the market',
      launchPlan: response.split('**30-Day Launch Plan**')[1]?.split('**')[0]?.trim() || '',
      keyMetrics: ['Customer acquisition cost', 'Monthly recurring revenue', 'Churn rate'],
      challenges: ['Initial customer acquisition', 'Product-market fit validation'],
      solutions: ['Targeted outreach', 'Rapid iteration based on feedback'],
      keyFeatures: ['Efficiency', 'Quality', 'Innovation'],
      marketingBudget: '$500',
      launchGoals: ['10 customers', '5 testimonials', '$1000 MRR'],
    }
  }
}