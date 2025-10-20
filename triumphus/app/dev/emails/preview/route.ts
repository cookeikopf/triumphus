/**
 * Email Preview API Route
 * Renders email templates for preview
 */

import { NextRequest } from 'next/server';
import { render } from '@react-email/components';
import WelcomeEmail from '@/emails/WelcomeEmail';
import PasswordResetEmail from '@/emails/PasswordResetEmail';
import ProjectUpdateEmail from '@/emails/ProjectUpdateEmail';
import SubscriptionConfirmedEmail from '@/emails/SubscriptionConfirmedEmail';
import SubscriptionFailedEmail from '@/emails/SubscriptionFailedEmail';
import SubscriptionCancelledEmail from '@/emails/SubscriptionCancelledEmail';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const template = searchParams.get('template');

  // Sample data for previews
  const sampleData = {
    firstName: 'John',
    projectName: 'My Awesome Startup',
    projectLink: 'https://triumphus.app/building/123',
    resetLink: 'https://triumphus.app/reset-password?token=sample-token-123',
    tier: 'Pro',
    tierFeatures: [
      '5 landing pages',
      '10,000 email subscribers',
      'Custom domains',
      'Advanced analytics',
      'A/B testing',
      'Priority support',
    ],
    endDate: 'December 31, 2025',
  };

  let emailHtml: string;

  try {
    switch (template) {
      case 'welcome':
        emailHtml = await render(WelcomeEmail({ firstName: sampleData.firstName }));
        break;

      case 'password-reset':
        emailHtml = await render(
          PasswordResetEmail({
            firstName: sampleData.firstName,
            resetLink: sampleData.resetLink,
          })
        );
        break;

      case 'project-completed':
        emailHtml = await render(
          ProjectUpdateEmail({
            firstName: sampleData.firstName,
            projectName: sampleData.projectName,
            updateType: 'completed',
            message:
              'Great news! Your project is complete and ready to view. All your generated assets are available for download.',
            projectLink: sampleData.projectLink,
          })
        );
        break;

      case 'project-progress':
        emailHtml = await render(
          ProjectUpdateEmail({
            firstName: sampleData.firstName,
            projectName: sampleData.projectName,
            updateType: 'progress',
            message:
              'Your project is being built! Our AI agents are hard at work creating your landing page, marketing copy, and business documents.',
            projectLink: sampleData.projectLink,
          })
        );
        break;

      case 'project-error':
        emailHtml = await render(
          ProjectUpdateEmail({
            firstName: sampleData.firstName,
            projectName: sampleData.projectName,
            updateType: 'error',
            message:
              'We encountered an issue while building your project. Please review the error details in your dashboard and contact support if you need help.',
            projectLink: sampleData.projectLink,
          })
        );
        break;

      case 'subscription-confirmed':
        emailHtml = await render(
          SubscriptionConfirmedEmail({
            firstName: sampleData.firstName,
            tier: sampleData.tier,
            tierFeatures: sampleData.tierFeatures,
          })
        );
        break;

      case 'subscription-failed':
        emailHtml = await render(
          SubscriptionFailedEmail({
            firstName: sampleData.firstName,
            tier: sampleData.tier,
          })
        );
        break;

      case 'subscription-cancelled':
        emailHtml = await render(
          SubscriptionCancelledEmail({
            firstName: sampleData.firstName,
            tier: sampleData.tier,
            endDate: sampleData.endDate,
          })
        );
        break;

      default:
        return new Response('Template not found', { status: 404 });
    }

    return new Response(emailHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('[Email Preview] Error rendering template:', error);
    return new Response('Error rendering template: ' + (error as Error).message, {
      status: 500,
    });
  }
}
