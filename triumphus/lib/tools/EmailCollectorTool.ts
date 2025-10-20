/**
 * EmailCollectorTool - Manages email collection, storage, and opt-in flows
 * Handles waitlist signups, double opt-in, and welcome emails
 */

import { Tool, ToolCategory, ToolContext, ToolResult, ValidationResult } from './ToolExecutor'
import { db } from '@/lib/db'

export interface EmailCollectorParams {
  email: string
  projectId: string
  source?: string // Where the signup came from (landing page, widget, etc.)
  metadata?: Record<string, any> // Additional data (name, company, etc.)
  listId?: string // Optional list/segment ID
  sendWelcomeEmail?: boolean
  requireDoubleOptIn?: boolean
}

export interface EmailCollectorOutput {
  emailId: string
  email: string
  status: 'pending' | 'confirmed' | 'unsubscribed' | 'bounced'
  confirmationToken?: string
  confirmationUrl?: string
  welcomeEmailSent?: boolean
  listId?: string
  subscribedAt: Date
  confirmedAt?: Date
}

export interface OptInConfirmParams {
  token: string
}

export interface WelcomeEmailParams {
  email: string
  projectId: string
  businessName: string
  customMessage?: string
}

export class EmailCollectorTool implements Tool {
  id = 'email-collector'
  name = 'Email Collector'
  description = 'Collects and manages email signups with double opt-in and welcome emails'
  category = ToolCategory.COMMUNICATION
  requiresApproval = false
  costEstimate = 0 // Email sending cost minimal for MVP

  parameters = [
    {
      name: 'email',
      type: 'string' as const,
      description: 'Email address to collect',
      required: true,
      validation: {
        pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
      },
    },
    {
      name: 'projectId',
      type: 'string' as const,
      description: 'Project/business ID this email belongs to',
      required: true,
    },
    {
      name: 'source',
      type: 'string' as const,
      description: 'Source of the signup',
      required: false,
    },
    {
      name: 'sendWelcomeEmail',
      type: 'boolean' as const,
      description: 'Send welcome email after confirmation',
      required: false,
      default: true,
    },
    {
      name: 'requireDoubleOptIn',
      type: 'boolean' as const,
      description: 'Require email confirmation before adding to list',
      required: false,
      default: true,
    },
  ]

  /**
   * Validate parameters
   */
  validate(params: EmailCollectorParams): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []

    if (!params.email) {
      errors.push('Email address is required')
    } else if (!this.isValidEmail(params.email)) {
      errors.push('Invalid email address format')
    }

    if (!params.projectId) {
      errors.push('Project ID is required')
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    }
  }

  /**
   * Execute email collection
   */
  async execute(
    params: EmailCollectorParams,
    context: ToolContext
  ): Promise<ToolResult> {
    try {
      console.log(`[EmailCollectorTool] Collecting email: ${params.email}`)

      // Check if email already exists for this project
      const existing = await this.checkExistingEmail(params.email, params.projectId)

      if (existing) {
        return {
          success: true,
          output: existing,
          metadata: {
            alreadySubscribed: true,
          },
        }
      }

      // Generate confirmation token if double opt-in required
      const confirmationToken = params.requireDoubleOptIn !== false
        ? this.generateToken()
        : undefined

      // Save email to database
      const emailRecord = await this.saveEmail({
        email: params.email,
        projectId: params.projectId,
        source: params.source || 'website',
        metadata: params.metadata || {},
        status: confirmationToken ? 'pending' : 'confirmed',
        confirmationToken,
        listId: params.listId,
      })

      // Send confirmation email if required
      let confirmationUrl
      if (confirmationToken) {
        confirmationUrl = await this.sendConfirmationEmail(
          params.email,
          params.projectId,
          confirmationToken
        )
      }

      // Send welcome email if auto-confirmed and enabled
      let welcomeEmailSent = false
      if (!confirmationToken && params.sendWelcomeEmail !== false) {
        welcomeEmailSent = await this.sendWelcomeEmail({
          email: params.email,
          projectId: params.projectId,
          businessName: 'Our Platform', // Will be fetched from project
        })
      }

      const output: EmailCollectorOutput = {
        emailId: emailRecord.id,
        email: emailRecord.email,
        status: emailRecord.status as any,
        confirmationToken,
        confirmationUrl,
        welcomeEmailSent,
        listId: emailRecord.listId ?? undefined,
        subscribedAt: emailRecord.createdAt,
        confirmedAt: emailRecord.confirmedAt ?? undefined,
      }

      console.log(`[EmailCollectorTool] Email collected successfully: ${params.email}`)

      return {
        success: true,
        output,
        metadata: {
          requiresConfirmation: !!confirmationToken,
          welcomeEmailSent,
        },
      }
    } catch (error) {
      console.error('[EmailCollectorTool] Error:', error)
      return {
        success: false,
        output: null,
        error: error instanceof Error ? error.message : 'Failed to collect email',
      }
    }
  }

  /**
   * Confirm email with token (double opt-in)
   */
  async confirmEmail(token: string): Promise<ToolResult> {
    try {
      console.log(`[EmailCollectorTool] Confirming email with token`)

      // Find email by confirmation token
      const emailRecord = await db.emailSubscriber.findFirst({
        where: {
          confirmationToken: token,
          status: 'pending',
        },
        include: {
          project: true,
        },
      })

      if (!emailRecord) {
        return {
          success: false,
          output: null,
          error: 'Invalid or expired confirmation token',
        }
      }

      // Update status to confirmed
      const confirmed = await db.emailSubscriber.update({
        where: { id: emailRecord.id },
        data: {
          status: 'confirmed',
          confirmedAt: new Date(),
          confirmationToken: null,
        },
      })

      // Send welcome email
      const welcomeEmailSent = await this.sendWelcomeEmail({
        email: confirmed.email,
        projectId: confirmed.projectId,
        businessName: emailRecord.project.name,
      })

      console.log(`[EmailCollectorTool] Email confirmed: ${confirmed.email}`)

      return {
        success: true,
        output: {
          emailId: confirmed.id,
          email: confirmed.email,
          status: 'confirmed',
          confirmedAt: confirmed.confirmedAt,
          welcomeEmailSent,
        },
      }
    } catch (error) {
      console.error('[EmailCollectorTool] Confirmation error:', error)
      return {
        success: false,
        output: null,
        error: error instanceof Error ? error.message : 'Failed to confirm email',
      }
    }
  }

  /**
   * Send confirmation email for double opt-in
   */
  private async sendConfirmationEmail(
    email: string,
    projectId: string,
    token: string
  ): Promise<string> {
    // Get project details
    const project = await db.project.findUnique({
      where: { id: projectId },
    })

    const businessName = project?.name || 'Our Platform'
    const confirmationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/confirm-email?token=${token}`

    // In MVP, we'll log the email. In production, integrate with SendGrid/Resend
    console.log(`[EmailCollectorTool] Confirmation email for ${email}`)
    console.log(`Confirmation URL: ${confirmationUrl}`)

    // TODO: Integrate with email service provider
    // await sendEmail({
    //   to: email,
    //   subject: `Confirm your email for ${businessName}`,
    //   html: this.getConfirmationEmailTemplate(businessName, confirmationUrl),
    // })

    return confirmationUrl
  }

  /**
   * Send welcome email after confirmation
   */
  private async sendWelcomeEmail(params: WelcomeEmailParams): Promise<boolean> {
    try {
      console.log(`[EmailCollectorTool] Sending welcome email to ${params.email}`)

      // TODO: Integrate with email service provider
      // await sendEmail({
      //   to: params.email,
      //   subject: `Welcome to ${params.businessName}!`,
      //   html: this.getWelcomeEmailTemplate(params.businessName, params.customMessage),
      // })

      return true
    } catch (error) {
      console.error('[EmailCollectorTool] Failed to send welcome email:', error)
      return false
    }
  }

  /**
   * Check if email already exists
   */
  private async checkExistingEmail(
    email: string,
    projectId: string
  ): Promise<EmailCollectorOutput | null> {
    const existing = await db.emailSubscriber.findFirst({
      where: {
        email,
        projectId,
      },
    })

    if (!existing) {
      return null
    }

    return {
      emailId: existing.id,
      email: existing.email,
      status: existing.status as any,
      listId: existing.listId ?? undefined,
      subscribedAt: existing.createdAt,
      confirmedAt: existing.confirmedAt ?? undefined,
    }
  }

  /**
   * Save email to database
   */
  private async saveEmail(data: {
    email: string
    projectId: string
    source: string
    metadata: any
    status: string
    confirmationToken?: string
    listId?: string
  }) {
    return await db.emailSubscriber.create({
      data: {
        email: data.email,
        projectId: data.projectId,
        source: data.source,
        metadata: data.metadata,
        status: data.status,
        confirmationToken: data.confirmationToken,
        listId: data.listId,
        confirmedAt: data.status === 'confirmed' ? new Date() : null,
      },
    })
  }

  /**
   * Generate random token for email confirmation
   */
  private generateToken(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`
  }

  /**
   * Validate email format
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  /**
   * Get confirmation email HTML template
   */
  private getConfirmationEmailTemplate(businessName: string, confirmationUrl: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirm your email</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Welcome to ${businessName}!</h1>
  </div>

  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">
      Thank you for signing up! We're excited to have you on board.
    </p>

    <p style="font-size: 16px; margin-bottom: 30px;">
      Please confirm your email address by clicking the button below:
    </p>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${confirmationUrl}"
         style="background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
        Confirm Email
      </a>
    </div>

    <p style="font-size: 14px; color: #666; margin-top: 30px;">
      If the button doesn't work, copy and paste this link into your browser:
    </p>
    <p style="font-size: 14px; color: #667eea; word-break: break-all;">
      ${confirmationUrl}
    </p>

    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

    <p style="font-size: 12px; color: #999; text-align: center;">
      This link will expire in 24 hours. If you didn't sign up for ${businessName}, you can safely ignore this email.
    </p>
  </div>
</body>
</html>
    `
  }

  /**
   * Get welcome email HTML template
   */
  private getWelcomeEmailTemplate(businessName: string, customMessage?: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome!</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">🎉 You're In!</h1>
  </div>

  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">
      Welcome to ${businessName}!
    </p>

    <p style="font-size: 16px; margin-bottom: 20px;">
      ${customMessage || 'Your email has been confirmed and you\'re now part of our exclusive community. We\'ll keep you updated on our progress and let you know as soon as we launch!'}
    </p>

    <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #667eea;">What's Next?</h3>
      <ul style="padding-left: 20px;">
        <li style="margin-bottom: 10px;">You'll be the first to know about our launch</li>
        <li style="margin-bottom: 10px;">Get exclusive early access and special pricing</li>
        <li style="margin-bottom: 10px;">Receive valuable tips and insights</li>
      </ul>
    </div>

    <p style="font-size: 14px; color: #666; margin-top: 30px;">
      Stay tuned for updates!
    </p>

    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

    <p style="font-size: 12px; color: #999; text-align: center;">
      If you'd like to unsubscribe, you can do so at any time by clicking here.
    </p>
  </div>
</body>
</html>
    `
  }
}

// Export singleton instance
export const emailCollectorTool = new EmailCollectorTool()
