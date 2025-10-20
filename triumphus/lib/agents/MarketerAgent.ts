/**
 * MarketerAgent - Marketing strategy and go-to-market planning
 * Creates launch plans, content strategies, social media campaigns, and email templates
 * NOW WITH REAL EMAIL SENDING CAPABILITIES!
 */

import { BaseAgent, AgentTask, AgentResult } from './BaseAgent'
import { MarketerOutput } from '@/types/agents'
import { db } from '@/lib/db'
import { executionLayer, ExecutionCapability, ExecutionContext } from '@/lib/execution/ExecutionLayer'
import { emailExecutionModule } from '@/lib/execution/modules/EmailExecutionModule'

export class MarketerAgent extends BaseAgent {
  constructor() {
    super({
      name: 'Marketer',
      role: 'Growth & Marketing Strategist',
      model: 'gpt-4',
      temperature: 0.8, // Higher creativity for marketing content
      maxTokens: 4000,
    })

    // Register Email execution module with execution layer
    executionLayer.registerModule(emailExecutionModule)
  }

  protected getSystemPrompt(): string {
    return `You are an expert growth marketer and launch strategist specializing in:
- Zero-to-one marketing for startups
- Viral growth tactics and product launches
- Content marketing and social media strategy
- Email marketing and conversion optimization
- Growth hacking and customer acquisition
- Community building and brand positioning

Your role is to:
1. Create comprehensive go-to-market strategies
2. Design viral launch campaigns
3. Write compelling copy that converts
4. Plan content calendars and social strategies
5. Identify low-cost, high-impact marketing tactics

Always be:
- Creative and attention-grabbing
- Data-driven with clear metrics
- Focused on organic growth and word-of-mouth
- Specific with actionable tactics
- Realistic about budget constraints

Format all responses as valid JSON with properly escaped strings.`
  }

  async execute(task: AgentTask): Promise<AgentResult> {
    console.log(`[${this.name}] Starting marketing strategy for project ${task.projectId}`)

    try {
      // Update agent status
      await this.updateAgentStatus(task.projectId, 'WORKING', 10)

      // Get project, strategy, and product
      const project = await db.project.findUnique({
        where: { id: task.projectId },
        include: {
          outputs: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      })

      if (!project) {
        throw new Error('Project not found')
      }

      const strategyOutput = project.outputs.find((o) => o.type === 'STRATEGY')
      const strategy = strategyOutput?.content
        ? JSON.parse(strategyOutput.content)
        : null

      // Create task record
      const taskId = await this.createTask(
        task.projectId,
        'MARKETING',
        'Create go-to-market strategy and launch plan'
      )

      await this.updateTaskStatus(taskId, 'RUNNING')
      await this.updateAgentStatus(task.projectId, 'WORKING', 30)

      // Build prompt for marketing strategy
      const userPrompt = `Create a comprehensive marketing and launch strategy for:

Business Name: ${project.name}
Description: ${project.description}
Target Market: ${project.targetMarket}
Value Proposition: ${strategy?.valueProposition || 'Innovative solution'}
Budget: ${project.budget}
Timeline: ${project.timeline}
Goals: ${project.goals}

Create a complete go-to-market plan in the following JSON format:
{
  "launchPlan": [
    {
      "week": 1,
      "day": 1,
      "task": "Task name",
      "description": "Detailed description",
      "deliverable": "What you'll have at the end"
    }
  ],
  "emailTemplates": [
    {
      "subject": "Email subject line",
      "body": "Complete email body with personalization",
      "purpose": "When and why to send this"
    }
  ],
  "socialPosts": [
    {
      "platform": "Twitter/LinkedIn/etc",
      "content": "Post content with hashtags",
      "schedule": "When to post (Day X, Time)"
    }
  ],
  "contentCalendar": [
    {
      "date": "Week 1, Day 1",
      "content": "Content piece title/topic",
      "channel": "Where to publish"
    }
  ],
  "adCopy": [
    {
      "headline": "Attention-grabbing headline",
      "description": "Compelling description",
      "cta": "Call to action"
    }
  ]
}

Focus on:
- Pre-launch buzz building
- Launch day tactics
- Post-launch growth
- Low-cost, high-impact strategies
- Specific, actionable steps
- Viral potential

Make it realistic for the budget and timeline, but ambitious!`

      await this.updateAgentStatus(task.projectId, 'WORKING', 50)

      // Call AI (OpenAI or Gemini)
      const { content, tokensUsed } = await this.callAI(task.userId, [
        { role: 'system', content: this.getSystemPrompt() },
        { role: 'user', content: userPrompt },
      ])

      await this.updateAgentStatus(task.projectId, 'WORKING', 70)

      // Parse marketer output
      const marketerOutput = this.parseJSON<MarketerOutput>(content, {
        launchPlan: [],
        emailTemplates: [],
        socialPosts: [],
        contentCalendar: [],
      })

      // Save as output
      const outputId = await this.saveOutput(
        task.projectId,
        'MARKETING',
        'Go-to-Market Strategy',
        marketerOutput
      )

      await this.updateAgentStatus(task.projectId, 'WORKING', 80)

      // SEND A WELCOME EMAIL TO THE USER!
      console.log(`[${this.name}] Attempting to send welcome email...`)

      // Get user email
      const user = await db.user.findUnique({
        where: { id: task.userId },
        select: { email: true, name: true }
      })

      if (user?.email && marketerOutput.emailTemplates?.length > 0) {
        // Find welcome email template or use first one
        const welcomeTemplate = marketerOutput.emailTemplates.find(
          t => t.purpose?.toLowerCase().includes('welcome')
        ) || marketerOutput.emailTemplates[0]

        // Execute email send via ExecutionLayer
        const executionContext: ExecutionContext = {
          projectId: task.projectId,
          agentId: this.name,
          userId: task.userId,
          environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
          dryRun: process.env.RESEND_API_KEY ? false : true, // Use dry run if no API key
        }

        const emailResult = await executionLayer.execute(
          ExecutionCapability.SEND_EMAIL,
          {
            to: user.email,
            subject: welcomeTemplate.subject || `Welcome to ${project.name}!`,
            body: {
              html: welcomeTemplate.body || (() => {
                const metadata = project.metadata && typeof project.metadata === 'string'
                  ? JSON.parse(project.metadata)
                  : (project.metadata as any || {})
                const deploymentUrl = metadata.deploymentUrl || 'being deployed'

                return `
                  <h1>Welcome to ${project.name}!</h1>
                  <p>We're excited to have you on board.</p>
                  <p>Your business journey starts here. We've created:</p>
                  <ul>
                    <li>✅ A comprehensive business strategy</li>
                    <li>✅ A landing page (${deploymentUrl})</li>
                    <li>✅ A complete marketing plan</li>
                  </ul>
                  <p>Best regards,<br/>The ${project.name} Team</p>
                `
              })(),
              text: `Welcome to ${project.name}! We're excited to have you on board.`
            },
            tags: ['welcome', 'onboarding', project.id]
          },
          executionContext
        )

        if (emailResult.success) {
          console.log(`[${this.name}] Successfully sent welcome email to ${user.email}`)

          // Log email send to audit trail
          await this.auditLog(task.userId, task.projectId, 'WELCOME_EMAIL_SENT', {
            recipient: user.email,
            messageId: emailResult.output?.messageId,
            template: 'welcome'
          })
        } else {
          console.warn(`[${this.name}] Failed to send welcome email: ${emailResult.error}`)
        }
      }

      // SCHEDULE FOLLOW-UP EMAILS IF CAMPAIGN CREATED
      if (marketerOutput.emailTemplates && marketerOutput.emailTemplates.length > 1) {
        console.log(`[${this.name}] Scheduling follow-up email campaign...`)

        // Create a drip campaign with the email templates
        const campaignEmails = marketerOutput.emailTemplates.slice(1, 4) // Next 3 emails

        for (let i = 0; i < campaignEmails.length; i++) {
          const template = campaignEmails[i]
          const delayDays = (i + 1) * 3 // Send every 3 days

          // Schedule email for future
          const scheduledAt = new Date()
          scheduledAt.setDate(scheduledAt.getDate() + delayDays)

          const scheduleResult = await executionLayer.execute(
            ExecutionCapability.SCHEDULE_CONTENT,
            {
              to: user?.email,
              subject: template.subject,
              body: {
                html: template.body,
                text: template.body.replace(/<[^>]*>/g, '') // Strip HTML for text version
              },
              scheduledAt: scheduledAt.toISOString(),
              tags: ['drip', `day-${delayDays}`, project.id]
            },
            {
              projectId: task.projectId,
              agentId: this.name,
              userId: task.userId,
              environment: 'development',
              dryRun: true // For now, just simulate scheduling
            }
          )

          if (scheduleResult.success) {
            console.log(`[${this.name}] Scheduled email ${i+1} for day ${delayDays}`)
          }
        }
      }

      await this.updateAgentStatus(task.projectId, 'WORKING', 90)

      // Update project to completed
      await db.project.update({
        where: { id: task.projectId },
        data: {
          phase: 'COMPLETED',
          overallProgress: 100,
        },
      })

      // Mark task as completed
      await this.updateTaskStatus(taskId, 'COMPLETED', marketerOutput)
      await this.updateAgentStatus(task.projectId, 'COMPLETED', 100)

      // Audit log
      await this.auditLog(task.userId, task.projectId, 'MARKETING_STRATEGY_CREATED', {
        outputId,
        tokensUsed,
      })

      console.log(`[${this.name}] Marketing strategy created successfully. Output ID: ${outputId}`)

      return {
        success: true,
        output: marketerOutput,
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
   * Generate social media content for a specific platform
   */
  async generateSocialContent(
    projectId: string,
    userId: string,
    platform: 'twitter' | 'linkedin' | 'instagram' | 'facebook',
    count: number = 5
  ): Promise<any[]> {
    const project = await db.project.findUnique({
      where: { id: projectId },
    })

    if (!project) {
      throw new Error('Project not found')
    }

    const prompt = `Create ${count} engaging social media posts for ${platform} promoting:

Business: ${project.name}
Description: ${project.description}
Target Audience: ${project.targetMarket}

Return as JSON array:
[
  {
    "content": "Post text with hashtags and emojis",
    "hook": "The attention-grabbing first line",
    "cta": "Call to action",
    "bestTime": "Recommended posting time"
  }
]

Make posts:
- Platform-appropriate (${platform} style and format)
- Attention-grabbing and engaging
- Include relevant hashtags
- Conversational and authentic
- Focused on value, not just promotion`

    const { content } = await this.callAI(userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: prompt },
    ])

    return this.parseJSON(content, [])
  }

  /**
   * Create email drip campaign
   */
  async createEmailCampaign(
    projectId: string,
    userId: string,
    campaignType: 'welcome' | 'nurture' | 'launch' | 'retention'
  ): Promise<any> {
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        outputs: {
          where: { type: 'STRATEGY' },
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

    const prompt = `Create a ${campaignType} email campaign for:

Business: ${project.name}
Description: ${project.description}
Value Proposition: ${strategy?.valueProposition || project.description}

Return in JSON format:
{
  "campaignName": "Campaign title",
  "emails": [
    {
      "sequence": 1,
      "sendAfter": "When to send (e.g., 'immediately', 'Day 3')",
      "subject": "Subject line",
      "preview": "Preview text",
      "body": "Full email body with HTML formatting",
      "goal": "What this email should achieve"
    }
  ]
}

Best practices:
- Compelling subject lines
- Personalized content
- Clear CTAs
- Value-focused, not salesy
- Mobile-optimized
- A/B test variations`

    const { content } = await this.callAI(userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: prompt },
    ])

    return this.parseJSON(content, {
      campaignName: 'Email Campaign',
      emails: [],
    })
  }
}
