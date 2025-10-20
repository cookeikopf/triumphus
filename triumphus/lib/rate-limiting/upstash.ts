/**
 * Rate Limiting with Upstash Redis
 *
 * Setup:
 * 1. Create account at https://console.upstash.com/
 * 2. Create a Redis database
 * 3. Copy credentials to .env.local:
 *    - UPSTASH_REDIS_REST_URL
 *    - UPSTASH_REDIS_REST_TOKEN
 */

import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { NextRequest, NextResponse } from 'next/server';
import { getEnv, isFeatureEnabled } from '@/lib/config/env';

// Initialize Redis client
let redis: Redis | null = null;

function getRedis(): Redis | null {
  if (!isFeatureEnabled('rateLimiting')) {
    return null;
  }

  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      console.warn('[Rate Limiting] Upstash credentials missing');
      return null;
    }

    redis = new Redis({
      url,
      token,
    });
  }

  return redis;
}

// Rate limit configurations
export const rateLimits = {
  // Strict limit for auth endpoints
  auth: {
    requests: 5,
    window: '1 m' as const,
  },
  // API endpoints
  api: {
    requests: 100,
    window: '1 m' as const,
  },
  // Content generation (expensive)
  aiGeneration: {
    requests: 10,
    window: '1 m' as const,
  },
  // Code execution (very expensive, stricter limits)
  codeExecution: {
    requests: 5,
    window: '1 m' as const,
  },
  // Email sending
  email: {
    requests: 20,
    window: '1 h' as const,
  },
  // Subscription/payment
  payment: {
    requests: 10,
    window: '1 h' as const,
  },
} as const;

// Create rate limiters
const rateLimiters = new Map<keyof typeof rateLimits, Ratelimit>();

function getRateLimiter(type: keyof typeof rateLimits): Ratelimit | null {
  const client = getRedis();
  if (!client) return null;

  if (!rateLimiters.has(type)) {
    const config = rateLimits[type];
    const limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(config.requests, config.window),
      analytics: true,
      prefix: `ratelimit:${type}`,
    });
    rateLimiters.set(type, limiter);
  }

  return rateLimiters.get(type)!;
}

/**
 * Get identifier for rate limiting (IP or user ID)
 */
function getIdentifier(request: NextRequest, userId?: string): string {
  if (userId) {
    return `user:${userId}`;
  }

  // Try to get real IP
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';

  return `ip:${ip}`;
}

/**
 * Check rate limit for a request
 */
export async function checkRateLimit(
  request: NextRequest,
  type: keyof typeof rateLimits,
  userId?: string
): Promise<{
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}> {
  const limiter = getRateLimiter(type);

  // If rate limiting is disabled or not configured, allow all requests
  if (!limiter) {
    return {
      success: true,
      limit: 999999,
      remaining: 999999,
      reset: Date.now() + 60000,
    };
  }

  const identifier = getIdentifier(request, userId);
  const result = await limiter.limit(identifier);

  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
  };
}

/**
 * Middleware to apply rate limiting
 */
export async function withRateLimit(
  request: NextRequest,
  type: keyof typeof rateLimits,
  userId?: string
): Promise<NextResponse | null> {
  const result = await checkRateLimit(request, type, userId);

  // Add rate limit headers
  const headers = new Headers();
  headers.set('X-RateLimit-Limit', result.limit.toString());
  headers.set('X-RateLimit-Remaining', result.remaining.toString());
  headers.set('X-RateLimit-Reset', result.reset.toString());

  if (!result.success) {
    return NextResponse.json(
      {
        error: 'Too many requests',
        code: 'RATE_LIMIT_EXCEEDED',
        limit: result.limit,
        reset: result.reset,
        retryAfter: Math.ceil((result.reset - Date.now()) / 1000),
      },
      {
        status: 429,
        headers,
      }
    );
  }

  return null; // No rate limit error
}

/**
 * Reset rate limit for an identifier (useful for testing)
 */
export async function resetRateLimit(
  type: keyof typeof rateLimits,
  identifier: string
): Promise<void> {
  const limiter = getRateLimiter(type);
  if (!limiter) return;

  // Note: Upstash Ratelimit doesn't expose a direct reset method.
  // To reset, you would need to manually delete keys from Redis.
  // This is a placeholder for future implementation or testing utilities.
  console.log(`[Rate Limiting] Reset requested for ${type}:${identifier} (not implemented)`);
}

/**
 * Get current rate limit status
 */
export async function getRateLimitStatus(
  request: NextRequest,
  type: keyof typeof rateLimits,
  userId?: string
): Promise<{
  limit: number;
  remaining: number;
  reset: number;
}> {
  const limiter = getRateLimiter(type);

  if (!limiter) {
    return {
      limit: 999999,
      remaining: 999999,
      reset: Date.now() + 60000,
    };
  }

  const identifier = getIdentifier(request, userId);
  const result = await limiter.getRemaining(identifier);

  return {
    limit: rateLimits[type].requests, // Get from config since getRemaining() doesn't return limit
    remaining: result.remaining,
    reset: result.reset,
  };
}

/**
 * Example usage in API route:
 *
 * export async function POST(request: NextRequest) {
 *   // Check rate limit
 *   const rateLimitError = await withRateLimit(request, 'api', session?.user?.id)
 *   if (rateLimitError) return rateLimitError
 *
 *   // Continue with request...
 * }
 */
