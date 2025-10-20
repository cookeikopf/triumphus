/**
 * E2E Tests: Landing Page
 *
 * Tests the public landing page functionality
 */

import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load successfully', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/Triumphus/i);

    // Check hero section is visible
    await expect(page.locator('main')).toBeVisible();
  });

  test('should display main CTA button', async ({ page }) => {
    // Check for main call-to-action
    const ctaButton = page.getByRole('link', { name: /launch|start|get started/i }).first();
    await expect(ctaButton).toBeVisible();
    await expect(ctaButton).toBeEnabled();
  });

  test('should navigate to sign in page', async ({ page }) => {
    // Click sign in link
    const signInLink = page.getByRole('link', { name: /sign in|login/i }).first();
    await signInLink.click();

    // Verify navigation
    await expect(page).toHaveURL(/\/auth\/signin/);
  });

  test('should display feature sections', async ({ page }) => {
    // Check for features section
    const featuresSection = page.locator('section').filter({ hasText: /features|agents|how it works/i }).first();
    await expect(featuresSection).toBeVisible();
  });

  test('should have responsive navigation', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Check that page is still usable
    await expect(page.locator('main')).toBeVisible();
  });

  test('should not have console errors', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Filter out known acceptable errors
    const criticalErrors = errors.filter(
      error => !error.includes('favicon') && !error.includes('chunk')
    );

    expect(criticalErrors).toHaveLength(0);
  });

  test('should load footer with legal links', async ({ page }) => {
    // Scroll to footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Check for legal links
    const privacyLink = page.getByRole('link', { name: /privacy/i });
    const termsLink = page.getByRole('link', { name: /terms|legal/i });

    await expect(privacyLink).toBeVisible();
    await expect(termsLink).toBeVisible();
  });
});
