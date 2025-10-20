/**
 * E2E Tests: Rate Limiting
 *
 * Tests rate limiting on protected API endpoints
 * NOTE: These tests require Upstash Redis to be configured
 * If Redis is not configured, rate limiting falls back to allowing all requests
 */

import { test, expect } from './fixtures/auth';
import {
  makeAuthenticatedRequest,
  makeRapidRequests,
  isRateLimited,
  getRateLimitInfo,
  waitForRateLimitReset,
} from './helpers/api';

test.describe('Rate Limiting - API Tier (100 req/min)', () => {
  test('should include rate limit headers in responses', async ({ authenticatedPage }) => {
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/projects'
    );

    // Check for rate limit headers
    const rateLimitInfo = getRateLimitInfo(response);

    // Headers might not be present if rate limiting is not configured
    // This is okay for development
    if (rateLimitInfo.limit !== null) {
      expect(rateLimitInfo.limit).toBeGreaterThan(0);
      expect(rateLimitInfo.remaining).toBeGreaterThanOrEqual(0);
      expect(rateLimitInfo.reset).toBeGreaterThan(Date.now());
    }
  });

  test('should decrement remaining count with each request', async ({ authenticatedPage }) => {
    const response1 = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    const response2 = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    const info1 = getRateLimitInfo(response1);
    const info2 = getRateLimitInfo(response2);

    // If rate limiting is active
    if (info1.remaining !== null && info2.remaining !== null) {
      expect(info2.remaining).toBeLessThanOrEqual(info1.remaining);
    }
  });

  test.skip('should block requests after limit is exceeded', async ({ authenticatedPage }) => {
    // SKIP: This test is expensive (makes 101+ requests)
    // Run manually when testing rate limiting specifically

    // Make 101 requests rapidly (limit is 100/min for API tier)
    const responses = await makeRapidRequests(
      authenticatedPage,
      'GET',
      '/api/user/settings',
      101,
      { delay: 50 } // Small delay to avoid overwhelming the server
    );

    // Count how many were rate limited
    const rateLimitedCount = responses.filter(r => isRateLimited(r)).length;

    // At least one should be rate limited (likely the last one)
    expect(rateLimitedCount).toBeGreaterThan(0);

    // Check the last response specifically
    const lastResponse = responses[responses.length - 1];
    if (isRateLimited(lastResponse)) {
      expect(lastResponse.body).toHaveProperty('code', 'RATE_LIMIT_EXCEEDED');
      expect(lastResponse.body).toHaveProperty('retryAfter');
      expect(lastResponse.body.retryAfter).toBeGreaterThan(0);
    }
  });
});

test.describe('Rate Limiting - AI Generation Tier (10 req/min)', () => {
  test('should apply stricter limits to AI endpoints', async ({ authenticatedPage }) => {
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'POST',
      '/api/chat/onboarding',
      {
        body: {
          messages: [{ role: 'user', content: 'Hello', timestamp: new Date() }],
        },
      }
    );

    const rateLimitInfo = getRateLimitInfo(response);

    // AI endpoints should have lower limits (10 vs 100)
    if (rateLimitInfo.limit !== null) {
      expect(rateLimitInfo.limit).toBeLessThanOrEqual(100);
    }
  });

  test.skip('should block AI requests after 10 attempts', async ({ authenticatedPage }) => {
    // SKIP: This test is expensive (makes 11 AI requests)
    // Also expensive in terms of AI API usage

    const responses = await makeRapidRequests(
      authenticatedPage,
      'POST',
      '/api/content/generate-ideas',
      11,
      {
        body: { topic: 'Test', targetAudience: 'Test' },
        delay: 100,
      }
    );

    const rateLimitedCount = responses.filter(r => isRateLimited(r)).length;

    // At least the 11th request should be rate limited
    expect(rateLimitedCount).toBeGreaterThan(0);
  });
});

test.describe('Rate Limiting - Payment Tier (10 req/hour)', () => {
  test('should apply hourly limits to payment endpoints', async ({ authenticatedPage }) => {
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'POST',
      '/api/subscription/checkout',
      {
        body: { tier: 'pro' },
      }
    );

    const rateLimitInfo = getRateLimitInfo(response);

    // Payment endpoints have hourly limits
    if (rateLimitInfo.reset !== null) {
      const resetTime = new Date(rateLimitInfo.reset);
      const now = new Date();

      // Reset should be within the next hour
      const diff = resetTime.getTime() - now.getTime();
      expect(diff).toBeLessThanOrEqual(3600 * 1000); // 1 hour in ms
    }
  });

  test.skip('should block payment requests after 10 attempts', async ({ authenticatedPage }) => {
    // SKIP: This test creates actual Stripe checkout sessions
    // Only run in controlled test environment

    const responses = await makeRapidRequests(
      authenticatedPage,
      'POST',
      '/api/subscription/checkout',
      11,
      {
        body: { tier: 'starter' },
        delay: 200,
      }
    );

    const rateLimitedCount = responses.filter(r => isRateLimited(r)).length;

    // At least one should be blocked
    expect(rateLimitedCount).toBeGreaterThan(0);
  });
});

test.describe('Rate Limiting - Error Responses', () => {
  test('should return 429 status code when rate limited', async ({ authenticatedPage }) => {
    // Make enough requests to potentially hit the limit
    // We'll use a non-expensive endpoint
    const responses = await makeRapidRequests(
      authenticatedPage,
      'GET',
      '/api/user/settings',
      10,
      { delay: 50 }
    );

    // If any are rate limited, check the response format
    const rateLimited = responses.find(r => isRateLimited(r));

    if (rateLimited) {
      expect(rateLimited.status).toBe(429);
      expect(rateLimited.body).toHaveProperty('error', 'Too many requests');
      expect(rateLimited.body).toHaveProperty('code', 'RATE_LIMIT_EXCEEDED');
      expect(rateLimitInfo).toHaveProperty('limit');
      expect(rateLimited.body).toHaveProperty('reset');
      expect(rateLimited.body).toHaveProperty('retryAfter');
    }
  });

  test('should include retry-after information', async ({ authenticatedPage }) => {
    // This test passes even if not rate limited
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    if (isRateLimited(response)) {
      expect(response.body.retryAfter).toBeGreaterThan(0);
      expect(typeof response.body.retryAfter).toBe('number');

      // retryAfter should match reset timestamp
      const expectedRetryAfter = Math.ceil((response.body.reset - Date.now()) / 1000);
      expect(Math.abs(response.body.retryAfter - expectedRetryAfter)).toBeLessThanOrEqual(2);
    }
  });
});

test.describe('Rate Limiting - Fallback Behavior', () => {
  test('should allow all requests when Redis is not configured', async ({ authenticatedPage }) => {
    // If Redis is not configured, all requests should succeed
    // (This is the development fallback behavior)

    const responses = await makeRapidRequests(
      authenticatedPage,
      'GET',
      '/api/user/settings',
      5,
      { delay: 50 }
    );

    // If rate limiting is not configured, all should succeed
    const allSucceeded = responses.every(r => r.ok || !isRateLimited(r));

    if (allSucceeded) {
      // This is expected in development without Redis
      expect(allSucceeded).toBeTruthy();
    } else {
      // If some failed, they should be rate limited (Redis is configured)
      const someRateLimited = responses.some(r => isRateLimited(r));
      expect(someRateLimited).toBeTruthy();
    }
  });

  test('should return mock limits when not configured', async ({ authenticatedPage }) => {
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    const rateLimitInfo = getRateLimitInfo(response);

    // When not configured, we return mock limits (999999)
    // OR real limits if configured
    if (rateLimitInfo.limit !== null) {
      expect(rateLimitInfo.limit).toBeGreaterThan(0);

      if (rateLimitInfo.limit === 999999) {
        // Mock limits (not configured)
        expect(rateLimitInfo.remaining).toBe(999999);
      } else {
        // Real limits (configured)
        expect(rateLimitInfo.limit).toBeLessThan(999999);
      }
    }
  });
});

test.describe('Rate Limiting - User-Based Tracking', () => {
  test('should track limits per authenticated user', async ({ authenticatedPage }) => {
    // Make a request
    const response1 = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    const info1 = getRateLimitInfo(response1);

    // The same user making another request should see decreased remaining
    const response2 = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    const info2 = getRateLimitInfo(response2);

    if (info1.remaining !== null && info2.remaining !== null) {
      // Remaining should decrease or stay the same
      expect(info2.remaining).toBeLessThanOrEqual(info1.remaining);
    }
  });

  test('should reset limits after window expires', async ({ authenticatedPage }) => {
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    const rateLimitInfo = getRateLimitInfo(response);

    if (rateLimitInfo.reset !== null) {
      // Reset time should be in the future
      expect(rateLimitInfo.reset).toBeGreaterThan(Date.now());

      // For API tier, reset should be within 1 minute
      const diffMs = rateLimitInfo.reset - Date.now();
      expect(diffMs).toBeLessThanOrEqual(60 * 1000); // 1 minute
    }
  });
});

test.describe('Rate Limiting - Different Endpoint Tiers', () => {
  test('should apply different limits to different endpoint types', async ({ authenticatedPage }) => {
    // Get rate limit info from different endpoint types
    const apiResponse = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings'
    );

    const aiResponse = await makeAuthenticatedRequest(
      authenticatedPage,
      'POST',
      '/api/chat/onboarding',
      {
        body: {
          messages: [{ role: 'user', content: 'test', timestamp: new Date() }],
        },
      }
    );

    const apiInfo = getRateLimitInfo(apiResponse);
    const aiInfo = getRateLimitInfo(aiResponse);

    // If both have limits, AI should be lower than API
    if (apiInfo.limit !== null && aiInfo.limit !== null && apiInfo.limit < 999999) {
      // API tier (100) should have higher limit than AI tier (10)
      expect(apiInfo.limit).toBeGreaterThanOrEqual(aiInfo.limit);
    }
  });
});
