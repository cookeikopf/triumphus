/**
 * Welcome Email Automation
 * Automatically sends welcome emails to new users
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface WelcomeEmailData {
  to: string;
  firstName: string;
  userId: string;
}

interface EmailService {
  sendEmail(data: {
    to: string;
    subject: string;
    html: string;
    from?: string;
  }): Promise<void>;
}

// Email templates based on docs/EMAIL_TEMPLATES.md
const emailTemplates = {
  welcome: (firstName: string) => ({
    subject: `Welcome to Triumphus! Let's build something amazing 🚀`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: white; padding: 40px 20px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
            .steps { background: #f7f9fc; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .step { margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Triumphus! 🚀</h1>
            </div>
            <div class="content">
              <p>Hey ${firstName}!</p>

              <p>Welcome to Triumphus! We're excited to help you turn your business ideas into real assets.</p>

              <h2>Here's what you can do right now:</h2>

              <div class="steps">
                <div class="step">
                  <strong>1. Create your first landing page</strong> - Takes less than 60 seconds<br>
                  <a href="https://triumphus.app/start" class="button">Start Building</a>
                </div>

                <div class="step">
                  <strong>2. Explore your dashboard</strong> - See all your pages, emails, and analytics<br>
                  <a href="https://triumphus.app/dashboard-v2" class="button">Go to Dashboard</a>
                </div>

                <div class="step">
                  <strong>3. Join our community</strong> - Get help and share wins<br>
                  <a href="https://discord.gg/triumphus" class="button">Join Discord</a>
                </div>
              </div>

              <h3>Quick Start Guide:</h3>
              <ul>
                <li>Click "Create Landing Page"</li>
                <li>Chat with our AI about your business</li>
                <li>Watch as it builds and deploys your page</li>
                <li>Share your new page and start collecting emails!</li>
              </ul>

              <p><strong>Need help?</strong> Just reply to this email or use the chat widget on our site.</p>

              <p>Let's build something amazing together! 💪</p>

              <p>Best,<br>The Triumphus Team</p>

              <p style="font-size: 14px; color: #666;">
                P.S. Check out our <a href="https://triumphus.app/tutorials">video tutorials</a> to get the most out of Triumphus.
              </p>
            </div>
            <div class="footer">
              <p>Triumphus - AI-Powered Business Builder<br>
              <a href="https://triumphus.app">https://triumphus.app</a></p>

              <p style="font-size: 12px;">
                You're receiving this email because you signed up for Triumphus.<br>
                <a href="{{unsubscribe_url}}">Unsubscribe</a> | <a href="https://triumphus.app/privacy">Privacy Policy</a>
              </p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  tips: (firstName: string) => ({
    subject: '5 tips to get the most from Triumphus',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .tip { background: #f7f9fc; padding: 20px; border-left: 4px solid #667eea; margin: 15px 0; border-radius: 4px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>5 Tips to Get the Most from Triumphus</h1>

            <p>Hey ${firstName}!</p>

            <p>Hope you're enjoying Triumphus! Here are 5 quick tips to help you succeed:</p>

            <div class="tip">
              <strong>1. Be specific with the AI</strong><br>
              The more details you share about your business, the better your landing page will be.
            </div>

            <div class="tip">
              <strong>2. Use custom domains</strong><br>
              Connect your own domain for a professional look (Pro plan)
            </div>

            <div class="tip">
              <strong>3. Export your email list regularly</strong><br>
              Keep backups of your subscribers - you own your data!
            </div>

            <div class="tip">
              <strong>4. Check your analytics daily</strong><br>
              Understanding what works helps you iterate faster
            </div>

            <div class="tip">
              <strong>5. Test different value propositions</strong><br>
              Create multiple pages to see which message resonates
            </div>

            <h3>Resources:</h3>
            <ul>
              <li><a href="https://triumphus.app/tutorials/first-page">Video Tutorial: Creating Your First Page</a></li>
              <li><a href="https://triumphus.app/docs/best-practices">Best Practices Guide</a></li>
              <li><a href="https://community.triumphus.app">Community Forum</a></li>
            </ul>

            <p><strong>Have questions?</strong> Reply to this email or chat with us!</p>

            <p>Happy building! 🚀<br>
            The Triumphus Team</p>

            <div class="footer">
              <p>Triumphus - AI-Powered Business Builder<br>
              <a href="https://triumphus.app">https://triumphus.app</a></p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),
};

/**
 * Send welcome email to new user
 */
export async function sendWelcomeEmail(
  emailService: EmailService,
  userData: WelcomeEmailData
): Promise<void> {
  const { subject, html } = emailTemplates.welcome(userData.firstName);

  await emailService.sendEmail({
    to: userData.to,
    subject,
    html,
    from: process.env.EMAIL_FROM || 'hello@triumphus.app',
  });

  // Log email sent
  await prisma.emailLog.create({
    data: {
      userId: userData.userId,
      template: 'welcome',
      email: userData.to,
      subject,
      status: 'sent',
      sentAt: new Date(),
    },
  }).catch(() => {
    // Email log is optional, don't fail if it doesn't work
  });
}

/**
 * Send tips email (Day 1 after signup)
 */
export async function sendTipsEmail(
  emailService: EmailService,
  userData: WelcomeEmailData
): Promise<void> {
  const { subject, html } = emailTemplates.tips(userData.firstName);

  await emailService.sendEmail({
    to: userData.to,
    subject,
    html,
    from: process.env.EMAIL_FROM || 'hello@triumphus.app',
  });

  await prisma.emailLog.create({
    data: {
      userId: userData.userId,
      template: 'tips',
      email: userData.to,
      subject,
      status: 'sent',
      sentAt: new Date(),
    },
  }).catch(() => {});
}

/**
 * Schedule welcome email series for a new user
 */
export async function scheduleWelcomeSeries(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true },
  });

  if (!user || !user.email) {
    throw new Error('User not found or email missing');
  }

  const firstName = user.name?.split(' ')[0] || 'there';

  // Schedule emails (in a real system, use a job queue like BullMQ or Inngest)
  const emailSchedule = [
    { type: 'welcome', delayDays: 0 },
    { type: 'tips', delayDays: 1 },
    { type: 'features', delayDays: 3 },
    { type: 'upgrade', delayDays: 7 },
  ];

  for (const schedule of emailSchedule) {
    const scheduledFor = new Date();
    scheduledFor.setDate(scheduledFor.getDate() + schedule.delayDays);

    await prisma.emailSchedule.create({
      data: {
        userId,
        template: schedule.type,
        email: user.email,
        subject: `${schedule.type} email`,
        scheduledAt: scheduledFor,
        status: 'pending',
      },
    }).catch(() => {
      // Schedule is optional
    });
  }
}

/**
 * Process scheduled emails (run this via cron job)
 */
export async function processScheduledEmails(emailService: EmailService): Promise<void> {
  const now = new Date();

  const pendingEmails = await prisma.emailSchedule.findMany({
    where: {
      status: 'pending',
      scheduledAt: {
        lte: now,
      },
    },
    take: 100, // Process 100 at a time
  }).catch(() => []);

  for (const scheduled of pendingEmails) {
    // Get user for this scheduled email
    const user = await prisma.user.findUnique({
      where: { id: scheduled.userId },
      select: { id: true, email: true, name: true },
    });

    if (!user?.email) continue;

    const firstName = user.name?.split(' ')[0] || 'there';
    const userData: WelcomeEmailData = {
      to: user.email,
      firstName,
      userId: user.id,
    };

    try {
      if (scheduled.template === 'welcome') {
        await sendWelcomeEmail(emailService, userData);
      } else if (scheduled.template === 'tips') {
        await sendTipsEmail(emailService, userData);
      }
      // Add more email types as needed

      // Mark as sent
      await prisma.emailSchedule.update({
        where: { id: scheduled.id },
        data: { status: 'sent', sentAt: new Date() },
      }).catch(() => {});

    } catch (error) {
      console.error(`Failed to send ${scheduled.template} email to ${userData.to}:`, error);

      // Mark as failed
      await prisma.emailSchedule.update({
        where: { id: scheduled.id },
        data: {
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      }).catch(() => {});
    }
  }
}

/**
 * Simple email service implementation using fetch
 * Replace with your actual email service (Resend, SendGrid, etc.)
 */
export const createEmailService = (): EmailService => {
  const apiKey = process.env.EMAIL_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || 'hello@triumphus.app';

  return {
    async sendEmail(data) {
      if (!apiKey) {
        console.log('Email not sent (no API key):', data.to, data.subject);
        return;
      }

      // Example: Resend API
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: data.from || emailFrom,
          to: data.to,
          subject: data.subject,
          html: data.html,
        }),
      });

      if (!response.ok) {
        throw new Error(`Email service error: ${response.statusText}`);
      }
    },
  };
};
