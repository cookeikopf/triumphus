/**
 * EmailExecutionModule - Real email sending capability
 * Allows Marketer agent to send actual emails via Resend
 */

import { ExecutionModule, ExecutionCapability, ExecutionResult, ExecutionContext } from '../ExecutionLayer'
import { z } from 'zod'
import { Resend } from 'resend'

/**
 * Email parameters schema
 */
const EmailParamsSchema = z.object({
  to: z.union([z.string().email(), z.array(z.string().email())]),
  subject: z.string(),
  body: z.object({
    html: z.string().optional(),
    text: z.string().optional(),
  }).refine(data => data.html || data.text, {
    message: 'Either html or text body is required'
  }),
  from: z.string().email().optional(), // Will use default if not provided
  replyTo: z.string().email().optional(),
  cc: z.union([z.string().email(), z.array(z.string().email())]).optional(),
  bcc: z.union([z.string().email(), z.array(z.string().email())]).optional(),
  tags: z.array(z.string()).optional(),
  scheduledAt: z.string().datetime().optional(),
})

type EmailParams = z.infer<typeof EmailParamsSchema>

/**
 * Email campaign parameters
 */
const CampaignParamsSchema = z.object({
  name: z.string(),
  recipients: z.array(z.object({
    email: z.string().email(),
    name: z.string().optional(),
    data: z.record(z.any()).optional(), // Personalization data
  })),
  template: z.object({
    subject: z.string(),
    html: z.string(),
    text: z.string().optional(),
  }),
  schedule: z.object({
    sendAt: z.string().datetime().optional(),
    batchSize: z.number().optional(),
    delayBetweenBatches: z.number().optional(), // in seconds
  }).optional(),
  tracking: z.object({
    opens: z.boolean().default(true),
    clicks: z.boolean().default(true),
  }).optional(),
})

type CampaignParams = z.infer<typeof CampaignParamsSchema>

/**
 * Module for sending emails and managing campaigns
 */
export class EmailExecutionModule extends ExecutionModule {
  private resend: Resend | null
  private fromEmail: string
  private sendQueue: Map<string, any> = new Map()

  constructor() {
    super()
    const apiKey = process.env.RESEND_API_KEY
    this.resend = apiKey ? new Resend(apiKey) : null
    this.fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'
  }

  getName(): string {
    return 'EmailExecution'
  }

  getCapabilities(): ExecutionCapability[] {
    return [
      ExecutionCapability.SEND_EMAIL,
      ExecutionCapability.CREATE_CAMPAIGN,
      ExecutionCapability.SCHEDULE_CONTENT,
    ]
  }

  async execute(
    capability: ExecutionCapability,
    params: any,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    switch (capability) {
      case ExecutionCapability.SEND_EMAIL:
        return this.sendEmail(params, context)
      case ExecutionCapability.CREATE_CAMPAIGN:
        return this.createCampaign(params, context)
      case ExecutionCapability.SCHEDULE_CONTENT:
        return this.scheduleEmail(params, context)
      default:
        return {
          success: false,
          capability,
          error: `Capability ${capability} not implemented`
        }
    }
  }

  /**
   * Send a single email
   */
  private async sendEmail(
    params: any,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    console.log(`[EmailExecution] Sending email for project ${context.projectId}`)

    // Validate parameters
    const validation = EmailParamsSchema.safeParse(params)
    if (!validation.success) {
      return {
        success: false,
        capability: ExecutionCapability.SEND_EMAIL,
        error: `Invalid parameters: ${validation.error.message}`
      }
    }

    const emailParams = validation.data

    // Check if Resend is configured
    if (!this.resend) {
      console.warn('[EmailExecution] Resend not configured, using mock send')
      return this.mockSendEmail(emailParams, context)
    }

    try {
      // Send via Resend API
      // Build email options, ensuring either html or text is provided
      const emailOptions: any = {
        from: emailParams.from || this.fromEmail,
        to: emailParams.to,
        subject: emailParams.subject,
        replyTo: emailParams.replyTo,
        cc: emailParams.cc,
        bcc: emailParams.bcc,
        tags: emailParams.tags?.map(tag => ({ name: 'tag', value: tag })),
        scheduledAt: emailParams.scheduledAt,
      }

      // Add html or text (or both)
      if (emailParams.body.html) {
        emailOptions.html = emailParams.body.html
      }
      if (emailParams.body.text) {
        emailOptions.text = emailParams.body.text
      }

      const result = await this.resend.emails.send(emailOptions)

      console.log(`[EmailExecution] Email sent successfully: ${result.data?.id}`)

      return {
        success: true,
        capability: ExecutionCapability.SEND_EMAIL,
        output: {
          messageId: result.data?.id,
          to: emailParams.to,
          subject: emailParams.subject,
          scheduledAt: emailParams.scheduledAt,
        },
        metrics: {
          duration: 500,
          cost: this.calculateEmailCost(emailParams),
        },
        feedback: {
          performance: 100,
          suggestions: emailParams.body.html && !emailParams.body.text
            ? ['Consider adding a text version for better deliverability']
            : []
        }
      }
    } catch (error) {
      console.error('[EmailExecution] Failed to send email:', error)
      return {
        success: false,
        capability: ExecutionCapability.SEND_EMAIL,
        error: error instanceof Error ? error.message : 'Email send failed'
      }
    }
  }

  /**
   * Create and send an email campaign
   */
  private async createCampaign(
    params: any,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    console.log(`[EmailExecution] Creating campaign for project ${context.projectId}`)

    // Validate parameters
    const validation = CampaignParamsSchema.safeParse(params)
    if (!validation.success) {
      return {
        success: false,
        capability: ExecutionCapability.CREATE_CAMPAIGN,
        error: `Invalid parameters: ${validation.error.message}`
      }
    }

    const campaignParams = validation.data
    const campaignId = `campaign_${Date.now()}`

    // Check if Resend is configured
    if (!this.resend) {
      return this.mockCreateCampaign(campaignParams, context)
    }

    try {
      const results = {
        campaignId,
        name: campaignParams.name,
        totalRecipients: campaignParams.recipients.length,
        sent: 0,
        failed: 0,
        scheduled: 0,
        emails: [] as any[]
      }

      // Process in batches if configured
      const batchSize = campaignParams.schedule?.batchSize || campaignParams.recipients.length
      const delayBetween = campaignParams.schedule?.delayBetweenBatches || 0

      for (let i = 0; i < campaignParams.recipients.length; i += batchSize) {
        const batch = campaignParams.recipients.slice(i, i + batchSize)

        // Send to each recipient in the batch
        for (const recipient of batch) {
          try {
            // Personalize the email
            const personalizedHtml = this.personalizeContent(
              campaignParams.template.html,
              recipient.data || {}
            )
            const personalizedText = campaignParams.template.text
              ? this.personalizeContent(campaignParams.template.text, recipient.data || {})
              : undefined

            const result = await this.resend!.emails.send({
              from: this.fromEmail,
              to: recipient.email,
              subject: this.personalizeContent(campaignParams.template.subject, recipient.data || {}),
              html: personalizedHtml,
              text: personalizedText,
              scheduledAt: campaignParams.schedule?.sendAt,
              tags: [
                { name: 'campaign', value: campaignId },
                { name: 'project', value: context.projectId }
              ]
            })

            results.emails.push({
              recipient: recipient.email,
              messageId: result.data?.id,
              status: 'sent'
            })
            results.sent++

          } catch (error) {
            console.error(`[EmailExecution] Failed to send to ${recipient.email}:`, error)
            results.emails.push({
              recipient: recipient.email,
              error: error instanceof Error ? error.message : 'Send failed',
              status: 'failed'
            })
            results.failed++
          }
        }

        // Delay between batches if configured
        if (delayBetween > 0 && i + batchSize < campaignParams.recipients.length) {
          console.log(`[EmailExecution] Waiting ${delayBetween}s before next batch...`)
          await new Promise(resolve => setTimeout(resolve, delayBetween * 1000))
        }
      }

      console.log(`[EmailExecution] Campaign complete: ${results.sent} sent, ${results.failed} failed`)

      return {
        success: results.failed === 0,
        capability: ExecutionCapability.CREATE_CAMPAIGN,
        output: results,
        artifacts: {
          id: campaignId
        },
        metrics: {
          duration: Date.now(),
          cost: results.sent * 0.001, // Approximate cost per email
          resourcesUsed: {
            emails: results.sent
          }
        },
        feedback: {
          performance: Math.round((results.sent / results.totalRecipients) * 100),
          suggestions: results.failed > 0
            ? [`${results.failed} emails failed - check recipient addresses`]
            : [],
          warnings: results.failed > results.totalRecipients * 0.1
            ? ['High failure rate detected - review email list quality']
            : []
        }
      }
    } catch (error) {
      console.error('[EmailExecution] Campaign creation failed:', error)
      return {
        success: false,
        capability: ExecutionCapability.CREATE_CAMPAIGN,
        error: error instanceof Error ? error.message : 'Campaign creation failed'
      }
    }
  }

  /**
   * Schedule an email for later
   */
  private async scheduleEmail(
    params: any,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    // For now, this just adds scheduledAt to the email params
    const emailParams = {
      ...params,
      scheduledAt: params.scheduledAt || params.sendAt
    }

    const result = await this.sendEmail(emailParams, context)

    if (result.success) {
      // Store in queue for tracking
      const queueId = `scheduled_${Date.now()}`
      this.sendQueue.set(queueId, {
        params: emailParams,
        context,
        scheduledAt: emailParams.scheduledAt
      })

      return {
        ...result,
        capability: ExecutionCapability.SCHEDULE_CONTENT,
        output: {
          ...result.output,
          queueId,
          scheduledAt: emailParams.scheduledAt
        }
      }
    }

    return result
  }

  /**
   * Personalize content with recipient data
   */
  private personalizeContent(template: string, data: Record<string, any>): string {
    let content = template

    // Replace {{variable}} with data values
    Object.entries(data).forEach(([key, value]) => {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g')
      content = content.replace(regex, String(value))
    })

    // Replace any remaining variables with empty string
    content = content.replace(/{{.*?}}/g, '')

    return content
  }

  /**
   * Calculate email cost (approximate)
   */
  private calculateEmailCost(params: EmailParams): number {
    const recipients = Array.isArray(params.to) ? params.to.length : 1
    const ccCount = params.cc ? (Array.isArray(params.cc) ? params.cc.length : 1) : 0
    const bccCount = params.bcc ? (Array.isArray(params.bcc) ? params.bcc.length : 1) : 0

    const totalRecipients = recipients + ccCount + bccCount
    return totalRecipients * 0.001 // $0.001 per email (approximate)
  }

  /**
   * Mock email send for development
   */
  private mockSendEmail(params: EmailParams, context: ExecutionContext): ExecutionResult {
    console.log('[EmailExecution] MOCK EMAIL SEND')
    console.log('[EmailExecution] To:', params.to)
    console.log('[EmailExecution] Subject:', params.subject)
    console.log('[EmailExecution] Body preview:', params.body.html?.substring(0, 100) || params.body.text?.substring(0, 100))

    return {
      success: true,
      capability: ExecutionCapability.SEND_EMAIL,
      output: {
        messageId: `mock_email_${Date.now()}`,
        to: params.to,
        subject: params.subject,
        mock: true
      },
      metrics: {
        duration: 100,
        cost: 0
      },
      feedback: {
        performance: 100,
        suggestions: ['This is a mock send - configure RESEND_API_KEY for real emails'],
        warnings: ['Running in development mode']
      }
    }
  }

  /**
   * Mock campaign creation for development
   */
  private mockCreateCampaign(params: CampaignParams, context: ExecutionContext): ExecutionResult {
    console.log('[EmailExecution] MOCK CAMPAIGN CREATION')
    console.log('[EmailExecution] Campaign:', params.name)
    console.log('[EmailExecution] Recipients:', params.recipients.length)

    const campaignId = `mock_campaign_${Date.now()}`

    return {
      success: true,
      capability: ExecutionCapability.CREATE_CAMPAIGN,
      output: {
        campaignId,
        name: params.name,
        totalRecipients: params.recipients.length,
        sent: params.recipients.length, // Mock assumes all sent
        failed: 0,
        scheduled: 0,
        mock: true
      },
      artifacts: {
        id: campaignId
      },
      metrics: {
        duration: 1000,
        cost: 0,
        resourcesUsed: {
          emails: params.recipients.length
        }
      },
      feedback: {
        performance: 100,
        suggestions: ['This is a mock campaign - configure RESEND_API_KEY for real sending'],
        warnings: ['Running in development mode']
      }
    }
  }

  async healthCheck(): Promise<{ healthy: boolean; details?: string }> {
    if (!this.resend) {
      return {
        healthy: true, // Still healthy, just in mock mode
        details: 'Running in mock mode - RESEND_API_KEY not configured'
      }
    }

    try {
      // Try to get domain info as a health check
      const domains = await this.resend.domains.list()

      return {
        healthy: true,
        details: `Resend API connected - ${domains.data?.data?.length || 0} domains configured`
      }
    } catch (error) {
      return {
        healthy: false,
        details: `Cannot reach Resend API: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }
  }
}

/**
 * Singleton instance
 */
export const emailExecutionModule = new EmailExecutionModule()