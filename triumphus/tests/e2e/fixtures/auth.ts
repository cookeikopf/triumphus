/**
 * Playwright Test Fixtures for Authentication
 *
 * Provides authenticated page contexts for testing protected routes
 */

import { test as base, Page } from '@playwright/test';

type AuthFixtures = {
  authenticatedPage: Page;
};

/**
 * Create a test user session
 * This is a placeholder - implement based on your auth system
 */
async function createAuthenticatedSession(page: Page): Promise<void> {
  // Navigate to sign in page
  await page.goto('/auth/signin');

  // Check if already signed in
  const url = page.url();
  if (url.includes('/dashboard') || url.includes('/start')) {
    return; // Already authenticated
  }

  // Fill in test credentials
  // NOTE: Update these credentials based on your test setup
  const testEmail = process.env.TEST_USER_EMAIL || 'test@triumphus.com';
  const testPassword = process.env.TEST_USER_PASSWORD || 'test123456';

  try {
    const emailInput = page.getByLabel(/email/i);
    const passwordInput = page.getByLabel(/password/i);
    const submitButton = page.getByRole('button', { name: /sign in|login/i });

    if (await emailInput.count() > 0) {
      await emailInput.fill(testEmail);
      await passwordInput.fill(testPassword);
      await submitButton.click();

      // Wait for redirect to dashboard or start page (sign-in success)
      await page.waitForURL(
        url => {
          const urlString = typeof url === 'string' ? url : url.toString();
          return urlString.includes('/dashboard') || urlString.includes('/start') || !urlString.includes('/signin');
        },
        { timeout: 15000 }
      );

      console.log('[Auth Fixture] Authentication complete, current URL:', page.url());
    }
  } catch (error) {
    console.warn('[Auth Fixture] Authentication setup encountered an error:', error);
    console.log('[Auth Fixture] Current URL:', page.url());
    // Continue anyway - some tests work even if redirect is slow
  }
}

/**
 * Extended test with authenticated page fixture
 */
export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await createAuthenticatedSession(page);

    await use(page);

    await context.close();
  },
});

export { expect } from '@playwright/test';
