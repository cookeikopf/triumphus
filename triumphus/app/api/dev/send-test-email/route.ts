/**
 * Test Email Sending API
 * Development-only endpoint to test email sending
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { withRateLimit } from '@/lib/rate-limiting/upstash';
import {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendProjectUpdateEmail,
  sendSubscriptionConfirmedEmail,
} from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    // Only allow in development
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { success: false, message: 'This endpoint is disabled in production' },
        { status: 403 }
      );
    }

    // Require authentication
    const user = await requireAuth();

    // Apply rate limiting for email sending (20 req/hour)
    const rateLimitError = await withRateLimit(request, 'email', user.id);
    if (rateLimitError) return rateLimitError;

    const { email, template } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email address is required' },
        { status: 400 }
      );
    }

    // Sample data for test emails
    const sampleData = {
      firstName: 'Test User',
      projectName: 'Sample Project',
      projectLink: 'https://triumphus.app/building/test-123',
      resetLink: 'https://triumphus.app/reset-password?token=test-token-123',
      tier: 'Pro',
      tierFeatures: [
        '5 landing pages',
        '10,000 email subscribers',
        'Custom domains',
        'Advanced analytics',
        'A/B testing',
        'Priority support',
      ],
    };

    let result;

    switch (template) {
      case 'welcome':
        result = await sendWelcomeEmail(email, sampleData.firstName);
        break;

      case 'password-reset':
        result = await sendPasswordResetEmail(email, sampleData.firstName, sampleData.resetLink);
        break;

      case 'project-completed':
        result = await sendProjectUpdateEmail(
          email,
          sampleData.firstName,
          sampleData.projectName,
          'completed',
          'Great news! Your test project is complete.',
          sampleData.projectLink
        );
        break;

      case 'subscription-confirmed':
        result = await sendSubscriptionConfirmedEmail(
          email,
          sampleData.firstName,
          sampleData.tier,
          sampleData.tierFeatures
        );
        break;

      default:
        return NextResponse.json(
          { success: false, message: 'Invalid template' },
          { status: 400 }
        );
    }

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `Test email sent successfully! ${result.messageId ? `Message ID: ${result.messageId}` : 'Check console for preview.'}`,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: `Failed to send email: ${result.error}`,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('[Test Email] Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Server error: ' + (error as Error).message,
      },
      { status: 500 }
    );
  }
}
