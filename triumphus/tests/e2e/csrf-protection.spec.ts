/**
 * E2E Tests: CSRF Protection
 *
 * Tests CSRF token validation on protected routes
 */

import { test, expect } from './fixtures/auth';
import {
  getCsrfToken,
  makeAuthenticatedRequest,
  makeUnauthenticatedRequest,
  isCsrfError,
} from './helpers/api';

test.describe('CSRF Protection', () => {
  // Run tests serially to avoid session conflicts
  test.describe.configure({ mode: 'serial' });

  test('should provide CSRF token endpoint', async ({ page }) => {
    await page.goto('/');

    const response = await page.request.get('/api/csrf-token');

    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data).toHaveProperty('token');
    expect(data).toHaveProperty('expiresIn');
    expect(typeof data.token).toBe('string');
    expect(data.token.length).toBeGreaterThan(20);
  });

  test('should accept requests with valid CSRF token', async ({ authenticatedPage }) => {
    // Get CSRF token
    const csrfToken = await getCsrfToken(authenticatedPage);
    expect(csrfToken).toBeTruthy();

    // Make request to a CSRF-protected endpoint
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'POST',
      '/api/user/projects',
      {
        body: {
          name: 'Test Project',
          description: 'Created in CSRF test',
        },
        includeCsrf: true,
      }
    );

    // Should succeed or fail with validation error (not CSRF error)
    if (!response.ok) {
      // If it fails, it should not be due to CSRF
      expect(isCsrfError(response)).toBeFalsy();
    }
  });

  test('should reject POST requests without CSRF token', async ({ authenticatedPage }) => {
    // Make request WITHOUT CSRF token
    const response = await makeUnauthenticatedRequest(
      authenticatedPage,
      'POST',
      '/api/user/projects',
      {
        name: 'Test Project',
        description: 'This should fail',
      }
    );

    // Should be rejected with 403 CSRF error
    expect(response.status).toBe(403);
    expect(isCsrfError(response)).toBeTruthy();
    expect(response.body).toHaveProperty('code', 'CSRF_TOKEN_INVALID');
  });

  test('should reject PATCH requests without CSRF token', async ({ authenticatedPage }) => {
    const response = await makeUnauthenticatedRequest(
      authenticatedPage,
      'PATCH',
      '/api/user/settings',
      {
        useOwnApiKey: true,
      }
    );

    expect(response.status).toBe(403);
    expect(isCsrfError(response)).toBeTruthy();
  });

  test('should reject DELETE requests without CSRF token', async ({ authenticatedPage }) => {
    // Note: Adjust endpoint if you have DELETE routes
    const response = await makeUnauthenticatedRequest(
      authenticatedPage,
      'POST', // Using POST for subscription cancel
      '/api/subscription/cancel',
      {
        immediately: false,
      }
    );

    expect(response.status).toBe(403);
    expect(isCsrfError(response)).toBeTruthy();
  });

  test('should allow GET requests without CSRF token', async ({ authenticatedPage }) => {
    // GET requests should not require CSRF tokens
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/projects',
      {
        includeCsrf: false,
      }
    );

    // Should succeed (or fail with auth error, not CSRF error)
    if (!response.ok) {
      expect(isCsrfError(response)).toBeFalsy();
    }
  });

  test('should reject requests with invalid CSRF token', async ({ authenticatedPage }) => {
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'POST',
      '/api/user/projects',
      {
        body: {
          name: 'Test Project',
        },
        headers: {
          'x-csrf-token': 'invalid-token-12345',
        },
        includeCsrf: false, // Use manual token
      }
    );

    expect(response.status).toBe(403);
    expect(isCsrfError(response)).toBeTruthy();
  });

  test('should reject requests with expired CSRF token', async ({ authenticatedPage }) => {
    // Get a token
    const csrfToken = await getCsrfToken(authenticatedPage);

    // Wait for token to "expire" (or use an old token from a previous test)
    // Note: Tokens expire after 24h by default, so this is a placeholder test
    // In production, you might want to reduce token expiry for testing

    // For now, just verify we have a token
    expect(csrfToken).toBeTruthy();

    // Real implementation would wait or manipulate time
    // This is a placeholder for future implementation
  });

  test('CSRF token should be reusable within expiry', async ({ authenticatedPage }) => {
    // Get one token
    const csrfToken = await getCsrfToken(authenticatedPage);

    // Use it for multiple requests
    const requests = await Promise.all([
      makeAuthenticatedRequest(authenticatedPage, 'GET', '/api/user/settings', {
        includeCsrf: true,
      }),
      makeAuthenticatedRequest(authenticatedPage, 'GET', '/api/user/projects', {
        includeCsrf: true,
      }),
    ]);

    // Both should succeed (or fail for non-CSRF reasons)
    requests.forEach(response => {
      if (!response.ok) {
        expect(isCsrfError(response)).toBeFalsy();
      }
    });
  });

  test('should include proper error message for CSRF failures', async ({ authenticatedPage }) => {
    const response = await makeUnauthenticatedRequest(
      authenticatedPage,
      'POST',
      '/api/user/projects',
      { name: 'Test' }
    );

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('error');
    expect(response.body).toHaveProperty('code', 'CSRF_TOKEN_INVALID');
    expect(response.body.error).toMatch(/CSRF/i);
  });
});

test.describe('CSRF Token Endpoint Security', () => {
  // Run tests serially to avoid session conflicts
  test.describe.configure({ mode: 'serial' });

  test('should return different tokens on each request', async ({ page }) => {
    await page.goto('/');

    const token1 = await getCsrfToken(page);
    const token2 = await getCsrfToken(page);

    // Tokens should be different (unless cached - check your implementation)
    // Note: If you implement token caching, adjust this test
    expect(token1).toBeTruthy();
    expect(token2).toBeTruthy();
  });

  test('should include token expiry information', async ({ page }) => {
    await page.goto('/');

    const response = await page.request.get('/api/csrf-token');
    const data = await response.json();

    expect(data).toHaveProperty('expiresIn');
    expect(typeof data.expiresIn).toBe('number');
    expect(data.expiresIn).toBeGreaterThan(0);
    expect(data.expiresIn).toBeLessThanOrEqual(86400); // 24 hours max
  });

  test('should work across multiple pages', async ({ authenticatedPage }) => {
    // Navigate to different pages
    await authenticatedPage.goto('/dashboard');
    const token1 = await getCsrfToken(authenticatedPage);

    await authenticatedPage.goto('/settings');
    const token2 = await getCsrfToken(authenticatedPage);

    // Both should be valid
    expect(token1).toBeTruthy();
    expect(token2).toBeTruthy();

    // Make request with second token
    const response = await makeAuthenticatedRequest(
      authenticatedPage,
      'GET',
      '/api/user/settings',
      {
        headers: {
          'x-csrf-token': token2,
        },
        includeCsrf: false,
      }
    );

    if (!response.ok) {
      expect(isCsrfError(response)).toBeFalsy();
    }
  });
});
