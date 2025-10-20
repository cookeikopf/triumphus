/**
 * Rate Limiting Configuration
 *
 * Defines rate limits for different endpoints and user tiers.
 *
 * Limits are expressed as:
 * - requests: number of requests allowed
 * - window: time window in seconds
 */

export interface RateLimitConfig {
  requests: number;
  window: number; // seconds
}

/**
 * Default rate limits by endpoint type
 */
export const RATE_LIMITS = {
  // Authentication endpoints
  auth: {
    login: { requests: 5, window: 60 * 15 }, // 5 attempts per 15 minutes
    register: { requests: 3, window: 60 * 60 }, // 3 attempts per hour
    passwordReset: { requests: 3, window: 60 * 60 }, // 3 attempts per hour
  },

  // API endpoints
  api: {
    // General API calls (default)
    default: { requests: 100, window: 60 }, // 100 requests per minute

    // AI/Chat endpoints (more expensive)
    chat: { requests: 20, window: 60 }, // 20 requests per minute
    agentTask: { requests: 10, window: 60 }, // 10 agent tasks per minute

    // File operations
    upload: { requests: 10, window: 60 }, // 10 uploads per minute
    download: { requests: 50, window: 60 }, // 50 downloads per minute
  },

  // Public endpoints (stricter limits)
  public: {
    default: { requests: 30, window: 60 }, // 30 requests per minute
  },
} as const;

/**
 * Rate limits by subscription tier
 * These override the default limits for premium users
 */
export const TIER_RATE_LIMITS = {
  free: {
    chat: { requests: 20, window: 60 },
    agentTask: { requests: 10, window: 60 },
  },
  pro: {
    chat: { requests: 100, window: 60 },
    agentTask: { requests: 50, window: 60 },
  },
  enterprise: {
    chat: { requests: 500, window: 60 },
    agentTask: { requests: 200, window: 60 },
  },
} as const;

/**
 * Get rate limit for a specific endpoint and user tier
 */
export function getRateLimit(
  endpoint: keyof typeof RATE_LIMITS.api,
  tier: keyof typeof TIER_RATE_LIMITS = 'free'
): RateLimitConfig {
  // Check if there's a tier-specific override
  if (tier in TIER_RATE_LIMITS && endpoint in TIER_RATE_LIMITS[tier]) {
    return TIER_RATE_LIMITS[tier][endpoint as keyof typeof TIER_RATE_LIMITS[typeof tier]];
  }

  // Fall back to default API limit
  return RATE_LIMITS.api[endpoint] || RATE_LIMITS.api.default;
}
