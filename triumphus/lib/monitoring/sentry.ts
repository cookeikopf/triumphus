/**
 * Sentry Configuration for Error Monitoring
 *
 * Setup:
 * 1. Create account at https://sentry.io
 * 2. Create new project (Next.js)
 * 3. Copy DSN to .env.local: NEXT_PUBLIC_SENTRY_DSN
 * 4. Optional: Add SENTRY_AUTH_TOKEN for source maps
 */

import * as Sentry from '@sentry/nextjs';
import { getEnv, isFeatureEnabled } from '@/lib/config/env';

export interface SentryConfig {
  dsn: string;
  environment: string;
  tracesSampleRate: number;
  enabled: boolean;
}

/**
 * Get Sentry configuration
 */
export function getSentryConfig(): SentryConfig {
  const env = getEnv();
  const enabled = isFeatureEnabled('errorTracking');

  return {
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || '',
    environment: env.NODE_ENV,
    tracesSampleRate: env.NODE_ENV === 'production' ? 0.1 : 1.0,
    enabled,
  };
}

/**
 * Initialize Sentry (call this in instrumentation.ts)
 */
export function initSentry(isServer: boolean = false) {
  const config = getSentryConfig();

  if (!config.enabled || !config.dsn) {
    console.log('[Sentry] Not initialized (missing DSN or disabled)');
    return;
  }

  const options: Sentry.BrowserOptions | Sentry.NodeOptions = {
    dsn: config.dsn,
    environment: config.environment,

    // Performance Monitoring
    tracesSampleRate: config.tracesSampleRate,

    // Session Replay (client only)
    ...(isServer
      ? {}
      : {
          replaysSessionSampleRate: 0.1,
          replaysOnErrorSampleRate: 1.0,
          integrations: [
            Sentry.replayIntegration({
              maskAllText: true,
              blockAllMedia: true,
            }),
          ],
        }),

    // Don't send in development
    enabled: config.environment !== 'development',

    // Ignore certain errors
    ignoreErrors: [
      // Browser errors
      'ResizeObserver loop limit exceeded',
      'Non-Error promise rejection captured',
      // Network errors
      'NetworkError',
      'Failed to fetch',
      'Load failed',
      // CSP errors
      'Content Security Policy',
    ],

    beforeSend(event, hint) {
      // Don't send errors in development
      if (config.environment === 'development') {
        console.log('[Sentry] Would send error:', event);
        return null;
      }

      // Filter out low-priority errors
      const error = hint.originalException;
      if (error instanceof Error) {
        // Don't send CSRF token errors (handled gracefully)
        if (error.message?.includes('CSRF')) {
          return null;
        }
      }

      return event;
    },
  };

  if (isServer) {
    Sentry.init(options as Sentry.NodeOptions);
  } else {
    Sentry.init(options as Sentry.BrowserOptions);
  }

  console.log(`[Sentry] Initialized for ${isServer ? 'server' : 'client'}`);
}

/**
 * Capture an exception with context
 */
export function captureException(
  error: Error,
  context?: Record<string, any>
) {
  const config = getSentryConfig();
  if (!config.enabled) {
    console.error('[Sentry disabled] Error:', error, context);
    return;
  }

  Sentry.withScope((scope) => {
    if (context) {
      Object.entries(context).forEach(([key, value]) => {
        scope.setContext(key, value);
      });
    }
    Sentry.captureException(error);
  });
}

/**
 * Capture a message with level
 */
export function captureMessage(
  message: string,
  level: Sentry.SeverityLevel = 'info',
  context?: Record<string, any>
) {
  const config = getSentryConfig();
  if (!config.enabled) {
    console.log(`[Sentry disabled] ${level}:`, message, context);
    return;
  }

  Sentry.withScope((scope) => {
    if (context) {
      Object.entries(context).forEach(([key, value]) => {
        scope.setContext(key, value);
      });
    }
    Sentry.captureMessage(message, level);
  });
}

/**
 * Set user context for error tracking
 */
export function setUser(user: {
  id: string;
  email?: string;
  username?: string;
}) {
  const config = getSentryConfig();
  if (!config.enabled) return;

  Sentry.setUser(user);
}

/**
 * Clear user context (e.g., on logout)
 */
export function clearUser() {
  const config = getSentryConfig();
  if (!config.enabled) return;

  Sentry.setUser(null);
}

/**
 * Add breadcrumb for debugging
 */
export function addBreadcrumb(
  message: string,
  data?: Record<string, any>,
  level: Sentry.SeverityLevel = 'info'
) {
  const config = getSentryConfig();
  if (!config.enabled) return;

  Sentry.addBreadcrumb({
    message,
    data,
    level,
    timestamp: Date.now() / 1000,
  });
}

/**
 * Wrap async function with Sentry error catching
 */
export function withSentry<T extends (...args: any[]) => any>(
  fn: T,
  name?: string
): T {
  const config = getSentryConfig();
  if (!config.enabled) return fn;

  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args);
    } catch (error) {
      captureException(error as Error, {
        function: name || fn.name,
        arguments: args,
      });
      throw error;
    }
  }) as T;
}
