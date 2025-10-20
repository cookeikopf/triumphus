/**
 * Error Logging Utility
 * Centralized error logging for production error tracking
 */

export interface ErrorLogContext {
  userId?: string;
  userEmail?: string;
  projectId?: string;
  page?: string;
  action?: string;
  additionalData?: Record<string, unknown>;
}

export interface ErrorLog {
  message: string;
  digest?: string;
  stack?: string;
  context?: ErrorLogContext;
  timestamp: Date;
  environment: string;
  userAgent?: string;
  url?: string;
}

/**
 * Log error to console and external error tracking service
 */
export function logError(error: Error & { digest?: string }, context?: ErrorLogContext): void {
  const errorLog: ErrorLog = {
    message: error.message,
    digest: error.digest,
    stack: error.stack,
    context,
    timestamp: new Date(),
    environment: process.env.NODE_ENV || 'development',
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  };

  // Always log to console
  console.error('Error logged:', {
    ...errorLog,
    // Don't log full stack to console in production
    stack: process.env.NODE_ENV === 'development' ? errorLog.stack : '[hidden in production]',
  });

  // In production, send to error tracking service
  if (process.env.NODE_ENV === 'production') {
    sendToErrorTrackingService(errorLog);
  }
}

/**
 * Send error to external error tracking service (Sentry, LogRocket, etc.)
 */
function sendToErrorTrackingService(errorLog: ErrorLog): void {
  // TODO: Integrate with error tracking service

  // Example for Sentry:
  // if (typeof window !== 'undefined' && window.Sentry) {
  //   window.Sentry.captureException(new Error(errorLog.message), {
  //     tags: {
  //       digest: errorLog.digest,
  //       page: errorLog.context?.page,
  //       environment: errorLog.environment,
  //     },
  //     extra: {
  //       ...errorLog.context?.additionalData,
  //       url: errorLog.url,
  //       userAgent: errorLog.userAgent,
  //     },
  //     user: errorLog.context?.userId
  //       ? {
  //           id: errorLog.context.userId,
  //           email: errorLog.context.userEmail,
  //         }
  //       : undefined,
  //   });
  // }

  // Example for LogRocket:
  // if (typeof window !== 'undefined' && window.LogRocket) {
  //   window.LogRocket.captureException(new Error(errorLog.message), {
  //     tags: {
  //       digest: errorLog.digest,
  //       page: errorLog.context?.page,
  //     },
  //     extra: errorLog.context?.additionalData,
  //   });
  // }

  // Fallback: Send to custom error API endpoint
  if (typeof window !== 'undefined') {
    fetch('/api/log-error', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(errorLog),
    }).catch((err) => {
      // Silently fail if error logging fails
      console.warn('Failed to send error to tracking service:', err);
    });
  }
}

/**
 * Create a user-friendly error message based on error type
 */
export function getUserFriendlyMessage(error: Error): string {
  const message = error.message.toLowerCase();

  // Network errors
  if (message.includes('fetch') || message.includes('network')) {
    return 'Unable to connect to the server. Please check your internet connection and try again.';
  }

  // Authentication errors
  if (message.includes('auth') || message.includes('unauthorized') || message.includes('401')) {
    return 'Your session has expired. Please log in again to continue.';
  }

  // Permission errors
  if (message.includes('permission') || message.includes('forbidden') || message.includes('403')) {
    return 'You don\'t have permission to access this resource. Please contact support if you believe this is an error.';
  }

  // Not found errors
  if (message.includes('not found') || message.includes('404')) {
    return 'The requested resource could not be found. It may have been moved or deleted.';
  }

  // Server errors
  if (message.includes('500') || message.includes('server')) {
    return 'Our servers are experiencing issues. We\'re working to fix this. Please try again in a few minutes.';
  }

  // Database errors
  if (message.includes('database') || message.includes('query')) {
    return 'We\'re having trouble accessing your data. Please try again in a moment.';
  }

  // Timeout errors
  if (message.includes('timeout')) {
    return 'The request took too long to complete. Please try again.';
  }

  // Rate limit errors
  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'You\'ve made too many requests. Please wait a moment and try again.';
  }

  // Generic fallback
  return 'Something went wrong. Please try again or contact support if the problem persists.';
}

/**
 * Check if error should trigger user notification
 */
export function shouldNotifyUser(error: Error): boolean {
  const message = error.message.toLowerCase();

  // Don't notify for expected errors
  const expectedErrors = [
    'user cancelled',
    'aborted',
    'network error',
    'failed to fetch', // Often temporary
  ];

  return !expectedErrors.some((expected) => message.includes(expected));
}

/**
 * Extract error metadata for better debugging
 */
export function extractErrorMetadata(error: Error): Record<string, unknown> {
  const metadata: Record<string, unknown> = {
    name: error.name,
    message: error.message,
  };

  // Add custom properties if they exist
  const customError = error as any;
  if (customError.code) metadata.code = customError.code;
  if (customError.statusCode) metadata.statusCode = customError.statusCode;
  if (customError.response) metadata.response = customError.response;

  return metadata;
}
