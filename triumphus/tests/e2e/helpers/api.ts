/**
 * API Test Helpers
 *
 * Utilities for making API requests in E2E tests
 */

import { Page, APIRequestContext } from '@playwright/test';

export interface ApiResponse {
  status: number;
  ok: boolean;
  body: any;
  headers: Record<string, string>;
}

/**
 * Fetch CSRF token from the API
 */
export async function getCsrfToken(page: Page): Promise<string> {
  const response = await page.request.get('/api/csrf-token');
  const data = await response.json();
  return data.token;
}

/**
 * Make an authenticated API request with CSRF token
 */
export async function makeAuthenticatedRequest(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  options: {
    body?: any;
    headers?: Record<string, string>;
    includeCsrf?: boolean;
  } = {}
): Promise<ApiResponse> {
  const { body, headers = {}, includeCsrf = true } = options;

  // Get CSRF token for mutating requests
  if (includeCsrf && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    try {
      const csrfToken = await getCsrfToken(page);
      headers['x-csrf-token'] = csrfToken;
    } catch (error) {
      console.warn('Failed to get CSRF token:', error);
    }
  }

  // Set content type for JSON bodies
  if (body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await page.request.fetch(url, {
    method,
    headers,
    data: body ? JSON.stringify(body) : undefined,
  });

  // Playwright headers() returns an object, not an iterable
  const responseHeaders: Record<string, string> = response.headers();

  let responseBody: any;
  try {
    responseBody = await response.json();
  } catch {
    responseBody = await response.text();
  }

  return {
    status: response.status(),
    ok: response.ok(),
    body: responseBody,
    headers: responseHeaders,
  };
}

/**
 * Make multiple requests rapidly (for rate limit testing)
 */
export async function makeRapidRequests(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  count: number,
  options: {
    body?: any;
    headers?: Record<string, string>;
    includeCsrf?: boolean;
    delay?: number; // ms between requests
  } = {}
): Promise<ApiResponse[]> {
  const results: ApiResponse[] = [];
  const { delay = 0 } = options;

  for (let i = 0; i < count; i++) {
    const response = await makeAuthenticatedRequest(page, method, url, options);
    results.push(response);

    if (delay > 0 && i < count - 1) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  return results;
}

/**
 * Wait for rate limit to reset
 */
export async function waitForRateLimitReset(resetTimestamp: number): Promise<void> {
  const now = Date.now();
  const waitTime = Math.max(0, resetTimestamp - now + 1000); // +1s buffer

  if (waitTime > 0) {
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
}

/**
 * Make a request without CSRF token (to test CSRF protection)
 */
export async function makeUnauthenticatedRequest(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  body?: any
): Promise<ApiResponse> {
  return makeAuthenticatedRequest(page, method, url, {
    body,
    includeCsrf: false,
  });
}

/**
 * Check if response indicates rate limiting
 */
export function isRateLimited(response: ApiResponse): boolean {
  return response.status === 429 && response.body?.code === 'RATE_LIMIT_EXCEEDED';
}

/**
 * Check if response indicates CSRF error
 */
export function isCsrfError(response: ApiResponse): boolean {
  return response.status === 403 && response.body?.code === 'CSRF_TOKEN_INVALID';
}

/**
 * Get rate limit info from response headers
 */
export function getRateLimitInfo(response: ApiResponse): {
  limit: number | null;
  remaining: number | null;
  reset: number | null;
} {
  return {
    limit: response.headers['x-ratelimit-limit']
      ? parseInt(response.headers['x-ratelimit-limit'])
      : null,
    remaining: response.headers['x-ratelimit-remaining']
      ? parseInt(response.headers['x-ratelimit-remaining'])
      : null,
    reset: response.headers['x-ratelimit-reset']
      ? parseInt(response.headers['x-ratelimit-reset'])
      : null,
  };
}
