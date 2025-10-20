/**
 * Playwright Test Fixtures
 *
 * Provides reusable test utilities and authenticated contexts
 */

import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * Test user credentials
 */
export const TEST_USER = {
  email: 'test@triumphus.com',
  password: 'Test123456!',
  name: 'Test User',
};

/**
 * Extended test fixtures
 */
type TestFixtures = {
  authenticatedPage: Page;
};

/**
 * Helper: Sign in a user
 */
export async function signIn(page: Page, email: string, password: string) {
  await page.goto('/auth/signin');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');

  // Wait for redirect after successful login
  await page.waitForURL(/\/(dashboard|start)/);
}

/**
 * Helper: Create a test project
 */
export async function createProject(
  page: Page,
  projectData: {
    name: string;
    description: string;
    industry?: string;
    targetMarket?: string;
  }
) {
  await page.goto('/start');

  // Fill in project details
  await page.fill('input[name="name"]', projectData.name);
  await page.fill('textarea[name="description"]', projectData.description);

  if (projectData.industry) {
    await page.fill('input[name="industry"]', projectData.industry);
  }

  if (projectData.targetMarket) {
    await page.fill('input[name="targetMarket"]', projectData.targetMarket);
  }

  // Submit form
  await page.click('button[type="submit"]');

  // Wait for project creation
  await page.waitForURL(/\/building\/[a-z0-9-]+/);

  // Extract project ID from URL
  const url = page.url();
  const match = url.match(/\/building\/([a-z0-9-]+)/);
  return match ? match[1] : null;
}

/**
 * Helper: Wait for element to be visible
 */
export async function waitForVisible(page: Page, selector: string, timeout = 5000) {
  await page.waitForSelector(selector, { state: 'visible', timeout });
}

/**
 * Helper: Check accessibility
 */
export async function checkAccessibility(page: Page) {
  // Basic accessibility checks
  // In production, integrate with axe-core or similar

  // Check for basic accessibility attributes
  const html = await page.locator('html').getAttribute('lang');
  expect(html).toBeTruthy(); // HTML should have lang attribute

  // Check for main landmark
  const main = await page.locator('main').count();
  expect(main).toBeGreaterThan(0);

  // Check all images have alt text
  const images = await page.locator('img').all();
  for (const img of images) {
    const alt = await img.getAttribute('alt');
    expect(alt).not.toBeNull();
  }
}

/**
 * Fixture: Authenticated page
 */
export const test = base.extend<TestFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // Sign in before each test
    await signIn(page, TEST_USER.email, TEST_USER.password);

    // Use the authenticated page
    await use(page);

    // Cleanup: Sign out after test
    // await page.goto('/auth/signout');
  },
});

export { expect };
