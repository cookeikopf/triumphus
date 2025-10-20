/**
 * PostHog Analytics Integration
 * Client-side analytics tracking
 */

import posthog from 'posthog-js'

export function initPostHog() {
  if (typeof window === 'undefined') return

  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com'

  if (!posthogKey) {
    console.warn('PostHog API key not configured')
    return
  }

  posthog.init(posthogKey, {
    api_host: posthogHost,
    loaded: (posthog) => {
      if (process.env.NODE_ENV === 'development') {
        posthog.debug()
      }
    },
    capture_pageview: false, // We'll capture manually
    capture_pageleave: true,
    autocapture: true,
  })
}

export function identifyUser(userId: string, properties?: Record<string, any>) {
  if (typeof window === 'undefined') return
  posthog.identify(userId, properties)
}

export function trackEvent(event: string, properties?: Record<string, any>) {
  if (typeof window === 'undefined') return
  posthog.capture(event, properties)
}

export function trackPageView(path: string) {
  if (typeof window === 'undefined') return
  posthog.capture('$pageview', { $current_url: path })
}

export function resetUser() {
  if (typeof window === 'undefined') return
  posthog.reset()
}

// Export posthog instance for advanced usage
export { posthog }
