/**
 * Rate Limiting Middleware
 *
 * Provides functions to protect API routes from abuse.
 * Works with Next.js App Router route handlers.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { incrementRateLimit, getRateLimitKey } from './redis-client';
import { getRateLimit, RateLimitConfig } from './config';

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Check rate limit for a request
 *
 * @param identifier - Unique identifier (user ID, IP address, API key, etc.)
 * @param endpoint - Endpoint name (e.g., "chat", "agentTask")
 * @param config - Optional custom rate limit config
 * @returns Rate limit result
 */
export async function checkRateLimit(
  identifier: string,
  endpoint: string,
  config?: RateLimitConfig
): Promise<RateLimitResult> {
  // Get rate limit configuration
  const limit = config || getRateLimit(endpoint as any);

  // Generate Redis key
  const key = getRateLimitKey(identifier, endpoint);

  // Increment counter
  const { count, resetAt } = await incrementRateLimit(key, limit.window);

  // Check if limit exceeded
  const success = count <= limit.requests;
  const remaining = Math.max(0, limit.requests - count);

  return {
    success,
    limit: limit.requests,
    remaining,
    reset: Math.floor(resetAt / 1000), // Unix timestamp in seconds
  };
}

/**
 * Rate limit middleware for API routes
 *
 * Usage in route handler:
 * ```ts
 * export async function POST(request: NextRequest) {
 *   const rateLimitResult = await rateLimitMiddleware(request, 'chat');
 *   if (!rateLimitResult.success) {
 *     return rateLimitResult.response;
 *   }
 *
 *   // Your route logic here...
 * }
 * ```
 */
export async function rateLimitMiddleware(
  request: NextRequest,
  endpoint: string,
  config?: RateLimitConfig
): Promise<{
  success: boolean;
  response?: NextResponse;
  result?: RateLimitResult;
}> {
  try {
    // Get identifier (prefer user ID, fall back to IP)
    const identifier = await getIdentifier(request);

    // Check rate limit
    const result = await checkRateLimit(identifier, endpoint, config);

    if (!result.success) {
      // Rate limit exceeded
      const response = NextResponse.json(
        {
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.',
          details: {
            limit: result.limit,
            remaining: result.remaining,
            reset: result.reset,
            retryAfter: Math.ceil((result.reset * 1000 - Date.now()) / 1000),
          },
        },
        {
          status: 429,
          headers: createRateLimitHeaders(result),
        }
      );

      return { success: false, response };
    }

    // Rate limit OK
    return { success: true, result };
  } catch (error) {
    console.error('Rate limit middleware error:', error);

    // On error, allow the request but log for monitoring
    // In production with Sentry, you'd capture this
    return { success: true };
  }
}

/**
 * Get unique identifier for rate limiting
 *
 * Priority:
 * 1. Authenticated user ID
 * 2. API key (if present)
 * 3. IP address (fallback)
 */
async function getIdentifier(request: NextRequest): Promise<string> {
  // Try to get authenticated user
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      return `user:${session.user.id}`;
    }
  } catch (error) {
    // Session check failed, continue with other methods
  }

  // Check for API key in Authorization header
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const apiKey = authHeader.substring(7);
    // Extract key ID (first 8 chars) for rate limiting
    const keyId = apiKey.substring(0, 8);
    return `apikey:${keyId}`;
  }

  // Fall back to IP address
  const ip = getClientIp(request);
  return `ip:${ip}`;
}

/**
 * Get client IP address from request
 *
 * Handles various proxy headers used by Vercel, Cloudflare, etc.
 */
function getClientIp(request: NextRequest): string {
  // Check common proxy headers
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwarded.split(',')[0].trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // Cloudflare
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  // Fallback (should not happen in production)
  return 'unknown';
}

/**
 * Create standard rate limit headers
 *
 * Follows IETF draft standard:
 * https://datatracker.ietf.org/doc/html/draft-polli-ratelimit-headers
 */
function createRateLimitHeaders(result: RateLimitResult): Headers {
  const headers = new Headers();

  headers.set('X-RateLimit-Limit', result.limit.toString());
  headers.set('X-RateLimit-Remaining', result.remaining.toString());
  headers.set('X-RateLimit-Reset', result.reset.toString());

  // Also set Retry-After for 429 responses
  if (!result.success) {
    const retryAfter = Math.ceil((result.reset * 1000 - Date.now()) / 1000);
    headers.set('Retry-After', retryAfter.toString());
  }

  return headers;
}

/**
 * Attach rate limit headers to a successful response
 *
 * Usage:
 * ```ts
 * const response = NextResponse.json({ data });
 * return attachRateLimitHeaders(response, rateLimitResult);
 * ```
 */
export function attachRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult
): NextResponse {
  const headers = createRateLimitHeaders(result);

  headers.forEach((value, key) => {
    response.headers.set(key, value);
  });

  return response;
}
