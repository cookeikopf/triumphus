/**
 * Email Service for Triumphus
 * Handles sending emails using Resend and React Email templates
 */

import { Resend } from 'resend';
import { render } from '@react-email/components';
import WelcomeEmail from '@/emails/WelcomeEmail';
import PasswordResetEmail from '@/emails/PasswordResetEmail';
import ProjectUpdateEmail from '@/emails/ProjectUpdateEmail';
import SubscriptionConfirmedEmail from '@/emails/SubscriptionConfirmedEmail';
import SubscriptionFailedEmail from '@/emails/SubscriptionFailedEmail';
import SubscriptionCancelledEmail from '@/emails/SubscriptionCancelledEmail';

// Initialize Resend client (lazy initialization to avoid build errors)
let resend: Resend | null = null;
const getResendClient = () => {
  if (!resend && process.env.RESEND_API_KEY) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }
  return resend;
};

const FROM_EMAIL = process.env.EMAIL_FROM || 'hello@triumphus.app';
const FROM_NAME = 'Triumphus Team';

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send welcome email to new user
 */
export async function sendWelcomeEmail(
  to: string,
  firstName: string
): Promise<EmailResult> {
  try {
    const emailHtml = await render(WelcomeEmail({ firstName }));

    if (!process.env.RESEND_API_KEY) {
      console.log('[Email Preview] Welcome email to:', to);
      console.log('[Email Preview] Subject: Welcome to Triumphus! Let\'s build something amazing 🚀');
      return { success: true, messageId: 'preview-mode' };
    }

    const client = getResendClient();
    if (!client) {
      return { success: false, error: 'Resend client not initialized' };
    }

    const { data, error } = await client.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject: `Welcome to Triumphus! Let's build something amazing 🚀`,
      html: emailHtml,
    });

    if (error) {
      console.error('[Email Error] Welcome email failed:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('[Email Error] Welcome email exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
  to: string,
  firstName: string,
  resetLink: string
): Promise<EmailResult> {
  try {
    const emailHtml = await render(PasswordResetEmail({ firstName, resetLink }));

    if (!process.env.RESEND_API_KEY) {
      console.log('[Email Preview] Password reset email to:', to);
      console.log('[Email Preview] Reset link:', resetLink);
      return { success: true, messageId: 'preview-mode' };
    }

    const client = getResendClient();
    if (!client) {
      return { success: false, error: 'Resend client not initialized' };
    }

    const { data, error } = await client.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject: 'Reset your Triumphus password',
      html: emailHtml,
    });

    if (error) {
      console.error('[Email Error] Password reset email failed:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('[Email Error] Password reset email exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send project update email
 */
export async function sendProjectUpdateEmail(
  to: string,
  firstName: string,
  projectName: string,
  updateType: 'completed' | 'progress' | 'error',
  message: string,
  projectLink: string
): Promise<EmailResult> {
  try {
    const emailHtml = await render(
      ProjectUpdateEmail({
        firstName,
        projectName,
        updateType,
        message,
        projectLink,
      })
    );

    const subjectMap = {
      completed: `✅ Your project "${projectName}" is ready!`,
      progress: `🔨 Progress update on "${projectName}"`,
      error: `⚠️ Action needed on "${projectName}"`,
    };

    if (!process.env.RESEND_API_KEY) {
      console.log('[Email Preview] Project update email to:', to);
      console.log('[Email Preview] Subject:', subjectMap[updateType]);
      return { success: true, messageId: 'preview-mode' };
    }

    const client = getResendClient();
    if (!client) {
      return { success: false, error: 'Resend client not initialized' };
    }

    const { data, error } = await client.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject: subjectMap[updateType],
      html: emailHtml,
    });

    if (error) {
      console.error('[Email Error] Project update email failed:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('[Email Error] Project update email exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send subscription confirmed email
 */
export async function sendSubscriptionConfirmedEmail(
  to: string,
  firstName: string,
  tier: string,
  tierFeatures: string[]
): Promise<EmailResult> {
  try {
    const emailHtml = await render(
      SubscriptionConfirmedEmail({ firstName, tier, tierFeatures })
    );

    if (!process.env.RESEND_API_KEY) {
      console.log('[Email Preview] Subscription confirmed email to:', to);
      console.log('[Email Preview] Tier:', tier);
      return { success: true, messageId: 'preview-mode' };
    }

    const client = getResendClient();
    if (!client) {
      return { success: false, error: 'Resend client not initialized' };
    }

    const { data, error } = await client.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject: `Payment confirmed! Welcome to ${tier} 🎉`,
      html: emailHtml,
    });

    if (error) {
      console.error('[Email Error] Subscription confirmed email failed:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('[Email Error] Subscription confirmed email exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send subscription failed email
 */
export async function sendSubscriptionFailedEmail(
  to: string,
  firstName: string,
  tier: string
): Promise<EmailResult> {
  try {
    const emailHtml = await render(SubscriptionFailedEmail({ firstName, tier }));

    if (!process.env.RESEND_API_KEY) {
      console.log('[Email Preview] Subscription failed email to:', to);
      return { success: true, messageId: 'preview-mode' };
    }

    const client = getResendClient();
    if (!client) {
      return { success: false, error: 'Resend client not initialized' };
    }

    const { data, error } = await client.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject: 'Action required: Payment failed',
      html: emailHtml,
    });

    if (error) {
      console.error('[Email Error] Subscription failed email failed:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('[Email Error] Subscription failed email exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send subscription cancelled email
 */
export async function sendSubscriptionCancelledEmail(
  to: string,
  firstName: string,
  tier: string,
  endDate: string
): Promise<EmailResult> {
  try {
    const emailHtml = await render(
      SubscriptionCancelledEmail({ firstName, tier, endDate })
    );

    if (!process.env.RESEND_API_KEY) {
      console.log('[Email Preview] Subscription cancelled email to:', to);
      return { success: true, messageId: 'preview-mode' };
    }

    const client = getResendClient();
    if (!client) {
      return { success: false, error: 'Resend client not initialized' };
    }

    const { data, error } = await client.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject: 'Sorry to see you go 😢',
      html: emailHtml,
    });

    if (error) {
      console.error('[Email Error] Subscription cancelled email failed:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('[Email Error] Subscription cancelled email exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Test email configuration
 */
export async function testEmailConfiguration(): Promise<{
  configured: boolean;
  error?: string;
}> {
  if (!process.env.RESEND_API_KEY) {
    return {
      configured: false,
      error: 'RESEND_API_KEY not configured',
    };
  }

  if (!process.env.EMAIL_FROM) {
    return {
      configured: false,
      error: 'EMAIL_FROM not configured',
    };
  }

  return { configured: true };
}
