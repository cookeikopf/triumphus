/**
 * Email Automation
 * Handles scheduled email campaigns and automation workflows
 */

import { PrismaClient } from '@prisma/client';
import { sendWelcomeEmail } from '@/lib/email';

const prisma = new PrismaClient();

/**
 * Send welcome email immediately after user signup
 * Call this from your signup/onboarding flow
 */
export async function triggerWelcomeEmail(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true },
  });

  if (!user || !user.email) {
    throw new Error('User not found or email missing');
  }

  const firstName = user.name?.split(' ')[0] || 'there';

  // Send welcome email
  const result = await sendWelcomeEmail(user.email, firstName);

  // Log email sent (optional - depends on if EmailLog model exists)
  if (result.success) {
    try {
      await prisma.emailLog.create({
        data: {
          userId,
          template: 'welcome',
          email: user.email,
          subject: 'Welcome to Triumphus',
          status: 'sent',
          sentAt: new Date(),
        },
      });
    } catch (error) {
      // Email log is optional, don't fail if table doesn't exist
      console.warn('[Email Log] Failed to log email:', error);
    }
  }
}

/**
 * Schedule welcome email series for a new user
 * This creates scheduled emails that will be sent by a cron job
 */
export async function scheduleWelcomeSeries(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true },
  });

  if (!user || !user.email) {
    throw new Error('User not found or email missing');
  }

  // Email schedule: Day 0 (welcome), Day 1 (tips), Day 3 (features), Day 7 (upgrade)
  const emailSchedule = [
    { type: 'welcome', delayDays: 0 },
    { type: 'tips', delayDays: 1 },
    { type: 'features', delayDays: 3 },
    { type: 'upgrade', delayDays: 7 },
  ];

  for (const schedule of emailSchedule) {
    const scheduledFor = new Date();
    scheduledFor.setDate(scheduledFor.getDate() + schedule.delayDays);

    try {
      await prisma.emailSchedule.create({
        data: {
          userId,
          template: schedule.type,
          email: user.email,
          subject: `${schedule.type} email`,
          scheduledAt: scheduledFor,
          status: 'pending',
        },
      });
    } catch (error) {
      // Email schedule is optional
      console.warn('[Email Schedule] Failed to schedule email:', error);
    }
  }
}

/**
 * Process scheduled emails (run this via cron job)
 * Example: Call this every hour to send pending emails
 *
 * Usage in cron job or Vercel Cron:
 * ```typescript
 * export async function GET() {
 *   await processScheduledEmails();
 *   return Response.json({ success: true });
 * }
 * ```
 */
export async function processScheduledEmails(): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
}> {
  const now = new Date();

  // Find emails that are due to be sent
  let pendingEmails;
  try {
    pendingEmails = await prisma.emailSchedule.findMany({
      where: {
        status: 'pending',
        scheduledAt: {
          lte: now,
        },
      },
      take: 100, // Process 100 at a time
    });
  } catch (error) {
    console.warn('[Email Schedule] Table may not exist:', error);
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  let succeeded = 0;
  let failed = 0;

  for (const scheduled of pendingEmails) {
    // Get user for this scheduled email
    const user = await prisma.user.findUnique({
      where: { id: scheduled.userId },
      select: { id: true, email: true, name: true },
    });

    if (!user?.email) {
      failed++;
      continue;
    }

    const firstName = user.name?.split(' ')[0] || 'there';

    try {
      // Send email based on template type
      if (scheduled.template === 'welcome') {
        await sendWelcomeEmail(user.email, firstName);
      }
      // Add more template types as they're implemented
      // else if (scheduled.template === 'tips') { ... }
      // else if (scheduled.template === 'features') { ... }

      // Mark as sent
      await prisma.emailSchedule.update({
        where: { id: scheduled.id },
        data: { status: 'sent', sentAt: new Date() },
      });

      succeeded++;
    } catch (error) {
      console.error(
        `[Email Automation] Failed to send ${scheduled.template} email to ${user.email}:`,
        error
      );

      // Mark as failed
      await prisma.emailSchedule.update({
        where: { id: scheduled.id },
        data: {
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });

      failed++;
    }
  }

  return {
    processed: pendingEmails.length,
    succeeded,
    failed,
  };
}
