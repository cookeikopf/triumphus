/**
 * Email Sending with Resend
 *
 * Setup:
 * 1. Create account at https://resend.com
 * 2. Verify your domain (add DNS records)
 * 3. Create API key
 * 4. Add to .env.local: RESEND_API_KEY
 * 5. Set FROM_EMAIL (e.g., noreply@yourdomain.com)
 */

import { Resend } from 'resend';
import { isFeatureEnabled } from '@/lib/config/env';

// Initialize Resend
let resend: Resend | null = null;

function getResend(): Resend | null {
  if (!isFeatureEnabled('email')) {
    return null;
  }

  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.warn('[Email] Resend API key missing');
      return null;
    }
    resend = new Resend(apiKey);
  }

  return resend;
}

// Email configuration
const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@triumphus.app';
const FROM_NAME = 'Triumphus';

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  tags?: { name: string; value: string }[];
}

/**
 * Send an email
 */
export async function sendEmail(options: EmailOptions): Promise<{
  success: boolean;
  id?: string;
  error?: string;
}> {
  const client = getResend();

  // If email is not configured, log instead
  if (!client) {
    console.log('[Email] Would send:', {
      to: options.to,
      subject: options.subject,
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
    });
    return { success: true, id: 'mock-email-id' };
  }

  try {
    const emailData: any = {
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: Array.isArray(options.to) ? options.to : [options.to],
      subject: options.subject,
      replyTo: options.replyTo,
      tags: options.tags,
    };

    // Add html or text (at least one required)
    if (options.html) {
      emailData.html = options.html;
    }
    if (options.text) {
      emailData.text = options.text;
    }

    const result = await client.emails.send(emailData);

    if (result.error) {
      console.error('[Email] Send error:', result.error);
      return { success: false, error: result.error.message };
    }

    console.log('[Email] Sent successfully:', result.data?.id);
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('[Email] Send failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Email Templates
 */

/**
 * Send welcome email to new users
 */
export async function sendWelcomeEmail(
  to: string,
  name: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to,
    subject: `Welcome to ${FROM_NAME}! 🎉`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to ${FROM_NAME}!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Thanks for joining ${FROM_NAME}! We're excited to have you on board.</p>
              <p>Get started by exploring your dashboard and creating your first project.</p>
              <a href="${process.env.NEXTAUTH_URL}/dashboard" class="button">Go to Dashboard</a>
              <p>If you have any questions, feel free to reach out to our support team.</p>
              <p>Best regards,<br>The ${FROM_NAME} Team</p>
            </div>
            <div class="footer">
              <p>${FROM_NAME} | Built for creators, by creators</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `Welcome to ${FROM_NAME}! Thanks for joining us. Get started at ${process.env.NEXTAUTH_URL}/dashboard`,
    tags: [{ name: 'category', value: 'welcome' }],
  });
}

/**
 * Send email verification
 */
export async function sendVerificationEmail(
  to: string,
  verificationUrl: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to,
    subject: 'Verify your email address',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Verify Your Email</h2>
            <p>Please click the button below to verify your email address:</p>
            <a href="${verificationUrl}" class="button">Verify Email</a>
            <p>Or copy and paste this link into your browser:</p>
            <p><a href="${verificationUrl}">${verificationUrl}</a></p>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't request this, please ignore this email.</p>
          </div>
        </body>
      </html>
    `,
    text: `Verify your email: ${verificationUrl}`,
    tags: [{ name: 'category', value: 'verification' }],
  });
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to,
    subject: 'Reset your password',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 30px; background: #dc2626; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .warning { background: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Reset Your Password</h2>
            <p>We received a request to reset your password. Click the button below to proceed:</p>
            <a href="${resetUrl}" class="button">Reset Password</a>
            <p>Or copy and paste this link into your browser:</p>
            <p><a href="${resetUrl}">${resetUrl}</a></p>
            <div class="warning">
              <strong>⚠️ Security Notice:</strong><br>
              This link will expire in 1 hour. If you didn't request this, please ignore this email and ensure your account is secure.
            </div>
          </div>
        </body>
      </html>
    `,
    text: `Reset your password: ${resetUrl}`,
    tags: [{ name: 'category', value: 'password-reset' }],
  });
}

/**
 * Send subscription confirmation
 */
export async function sendSubscriptionEmail(
  to: string,
  tier: string,
  amount: number
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to,
    subject: `Subscription Confirmed - ${tier} Plan`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .success { background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success">
              <h2>✅ Subscription Confirmed!</h2>
            </div>
            <p>Your ${tier} plan subscription has been activated.</p>
            <p><strong>Amount:</strong> $${(amount / 100).toFixed(2)}/month</p>
            <p>You now have access to all ${tier} plan features.</p>
            <a href="${process.env.NEXTAUTH_URL}/dashboard" class="button">Go to Dashboard</a>
            <p>Need help? Contact our support team anytime.</p>
          </div>
        </body>
      </html>
    `,
    text: `Your ${tier} plan subscription ($${(amount / 100).toFixed(2)}/month) has been confirmed!`,
    tags: [{ name: 'category', value: 'subscription' }],
  });
}

/**
 * Send campaign email (for email marketing)
 */
export async function sendCampaignEmail(
  to: string,
  subject: string,
  content: string,
  campaignId: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to,
    subject,
    html: content,
    tags: [
      { name: 'category', value: 'campaign' },
      { name: 'campaignId', value: campaignId },
    ],
  });
}

/**
 * Send batch emails (for campaigns)
 */
export async function sendBatchEmails(
  emails: Array<{
    to: string;
    subject: string;
    html: string;
  }>
): Promise<{
  success: boolean;
  sent: number;
  failed: number;
  errors: string[];
}> {
  const results = await Promise.allSettled(
    emails.map((email) => sendEmail(email))
  );

  const sent = results.filter((r) => r.status === 'fulfilled' && r.value.success).length;
  const failed = results.length - sent;
  const errors = results
    .filter((r) => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success))
    .map((r) => (r.status === 'rejected' ? r.reason : (r as any).value.error))
    .filter(Boolean);

  return {
    success: failed === 0,
    sent,
    failed,
    errors,
  };
}
