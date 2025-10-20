/**
 * Redis Client for Rate Limiting
 *
 * Uses Upstash Redis REST API for serverless environments.
 * Falls back to in-memory storage for development without Redis.
 */

import { Redis } from '@upstash/redis';

// In-memory fallback for development (not suitable for production with multiple instances)
const memoryStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Redis client instance (undefined if not configured)
 */
let redis: Redis | undefined;

try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
} catch (error) {
  console.warn('Failed to initialize Redis client:', error);
}

/**
 * Check if Redis is configured and available
 */
export function isRedisConfigured(): boolean {
  return redis !== undefined;
}

/**
 * Increment a rate limit counter
 *
 * @param key - Unique identifier for the rate limit (e.g., "ratelimit:user:123:chat")
 * @param windowSeconds - Time window in seconds
 * @returns Object with current count and reset timestamp
 */
export async function incrementRateLimit(
  key: string,
  windowSeconds: number
): Promise<{ count: number; resetAt: number }> {
  const now = Date.now();
  const resetAt = now + windowSeconds * 1000;

  if (redis) {
    try {
      // Use Redis pipeline for atomic operations
      const pipeline = redis.pipeline();

      // Increment counter
      pipeline.incr(key);

      // Set expiry (only if key is new)
      pipeline.expire(key, windowSeconds);

      // Get TTL to calculate reset time
      pipeline.ttl(key);

      const [count, , ttl] = await pipeline.exec<[number, number, number]>();

      const actualResetAt = ttl > 0 ? now + ttl * 1000 : resetAt;

      return {
        count: count || 1,
        resetAt: actualResetAt,
      };
    } catch (error) {
      console.error('Redis rate limit error, falling back to memory:', error);
      // Fall through to memory store on error
    }
  }

  // Fallback to in-memory store (development only)
  const existing = memoryStore.get(key);

  if (existing && existing.resetAt > now) {
    // Still within window, increment
    existing.count++;
    return existing;
  }

  // New window
  const newEntry = { count: 1, resetAt };
  memoryStore.set(key, newEntry);

  // Clean up expired entries (prevent memory leak)
  if (memoryStore.size > 10000) {
    const toDelete: string[] = [];
    const entries = Array.from(memoryStore.entries());
    for (const [k, v] of entries) {
      if (v.resetAt <= now) {
        toDelete.push(k);
      }
    }
    toDelete.forEach(k => memoryStore.delete(k));
  }

  return newEntry;
}

/**
 * Get current rate limit status without incrementing
 */
export async function getRateLimitStatus(
  key: string
): Promise<{ count: number; resetAt: number } | null> {
  const now = Date.now();

  if (redis) {
    try {
      const [count, ttl] = await Promise.all([
        redis.get<number>(key),
        redis.ttl(key),
      ]);

      if (count === null || ttl === null || ttl < 0) {
        return null;
      }

      return {
        count,
        resetAt: now + ttl * 1000,
      };
    } catch (error) {
      console.error('Redis get rate limit error:', error);
      // Fall through to memory store
    }
  }

  // Fallback to in-memory store
  const existing = memoryStore.get(key);
  if (existing && existing.resetAt > now) {
    return existing;
  }

  return null;
}

/**
 * Reset a rate limit (useful for testing or manual overrides)
 */
export async function resetRateLimit(key: string): Promise<void> {
  if (redis) {
    try {
      await redis.del(key);
      return;
    } catch (error) {
      console.error('Redis delete error:', error);
    }
  }

  memoryStore.delete(key);
}

/**
 * Generate a rate limit key for a user and endpoint
 */
export function getRateLimitKey(
  identifier: string,
  endpoint: string
): string {
  return `ratelimit:${identifier}:${endpoint}`;
}

/**
 * Health check for Redis connection
 */
export async function checkRedisHealth(): Promise<boolean> {
  if (!redis) {
    return false;
  }

  try {
    await redis.ping();
    return true;
  } catch (error) {
    console.error('Redis health check failed:', error);
    return false;
  }
}
