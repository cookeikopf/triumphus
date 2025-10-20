/**
 * Email Service - Public API
 *
 * Export all email sending functions for use throughout the application
 */

export {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendProjectUpdateEmail,
  sendSubscriptionConfirmedEmail,
  sendSubscriptionFailedEmail,
  sendSubscriptionCancelledEmail,
  testEmailConfiguration,
  type EmailResult,
} from './service';
