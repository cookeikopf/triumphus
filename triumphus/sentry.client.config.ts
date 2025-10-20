// This file configures the initialization of Sentry on the client.
// The config you add here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Adjust this value in production, or use tracesSampler for greater control
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,

  // Replay configuration
  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,

  integrations: [
    // Replay and BrowserTracing are automatically added by Next.js SDK
  ],

  // Filter out low-priority errors
  beforeSend(event, hint) {
    // Don't send events in development
    if (process.env.NODE_ENV !== 'production') {
      return null
    }

    const error = hint.originalException

    // Filter out known third-party errors
    if (error && typeof error === 'object' && 'message' in error) {
      const message = (error as Error).message

      // Ignore browser extension errors
      if (message?.includes('chrome-extension://')) return null
      if (message?.includes('moz-extension://')) return null

      // Ignore third-party script errors
      if (message?.includes('Script error')) return null

      // Ignore ResizeObserver errors (common, harmless)
      if (message?.includes('ResizeObserver loop')) return null
    }

    return event
  },

  // Breadcrumbs are automatically captured by Next.js SDK
  maxBreadcrumbs: 100,

  // Environment
  environment: process.env.NODE_ENV,

  // Release tracking
  release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,

  // Ignore certain URLs from being captured
  denyUrls: [
    /extensions\//i,
    /^chrome:\/\//i,
    /^chrome-extension:\/\//i,
    /^moz-extension:\/\//i,
  ],

  // Tags
  initialScope: {
    tags: {
      'runtime': 'browser',
    },
  },
})
