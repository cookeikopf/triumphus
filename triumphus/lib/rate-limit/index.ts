/**
 * Rate Limiting Module
 *
 * Provides rate limiting functionality using Redis (or in-memory fallback).
 *
 * @example
 * ```ts
 * // In an API route
 * import { rateLimitMiddleware } from '@/lib/rate-limit';
 *
 * export async function POST(request: NextRequest) {
 *   const rateLimit = await rateLimitMiddleware(request, 'chat');
 *   if (!rateLimit.success) {
 *     return rateLimit.response;
 *   }
 *
 *   // Your route logic...
 *   const response = NextResponse.json({ success: true });
 *   return attachRateLimitHeaders(response, rateLimit.result!);
 * }
 * ```
 */

export {
  rateLimitMiddleware,
  checkRateLimit,
  attachRateLimitHeaders,
  type RateLimitResult,
} from './middleware';

export {
  getRateLimit,
  RATE_LIMITS,
  TIER_RATE_LIMITS,
  type RateLimitConfig,
} from './config';

export {
  incrementRateLimit,
  getRateLimitStatus,
  resetRateLimit,
  getRateLimitKey,
  isRedisConfigured,
  checkRedisHealth,
} from './redis-client';
