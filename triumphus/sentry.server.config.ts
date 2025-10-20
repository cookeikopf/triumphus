// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Adjust this value in production, or use tracesSampler for greater control
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,

  integrations: [
    // Integrations are automatically added by Next.js SDK
  ],

  // Filter out low-priority errors
  beforeSend(event, hint) {
    // Don't send events in development
    if (process.env.NODE_ENV !== 'production') {
      return null
    }

    const error = hint.originalException

    // Filter out known errors
    if (error && typeof error === 'object' && 'message' in error) {
      const message = (error as Error).message

      // Ignore database connection timeouts in development
      if (message?.includes('Connection pool timeout') && process.env.NODE_ENV !== 'production') {
        return null
      }

      // Ignore expected errors
      if (message?.includes('NEXT_NOT_FOUND')) return null
      if (message?.includes('NEXT_REDIRECT')) return null
    }

    return event
  },

  // Breadcrumbs are automatically captured by Next.js SDK
  maxBreadcrumbs: 100,

  // Environment
  environment: process.env.NODE_ENV,

  // Release tracking
  release: process.env.VERCEL_GIT_COMMIT_SHA,

  // Server-specific settings
  serverName: process.env.VERCEL_REGION || 'local',

  // Tags
  initialScope: {
    tags: {
      'runtime': 'node',
      'vercel.region': process.env.VERCEL_REGION,
    },
  },

  // Performance monitoring for database queries
  tracesSampler: (samplingContext) => {
    // Sample all errors
    if (samplingContext.transactionContext.op === 'error') {
      return 1.0
    }

    // Sample API routes at higher rate
    if (samplingContext.transactionContext.name?.startsWith('GET /api/')) {
      return 0.2
    }
    if (samplingContext.transactionContext.name?.startsWith('POST /api/')) {
      return 0.5
    }

    // Default sample rate
    return 0.1
  },
})
