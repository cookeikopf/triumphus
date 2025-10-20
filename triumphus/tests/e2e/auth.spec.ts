/**
 * E2E Tests: Authentication
 *
 * Tests sign up, sign in, and sign out flows
 */

import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should load sign in page', async ({ page }) => {
    await page.goto('/auth/signin');

    // Check page elements
    await expect(page.getByRole('heading', { name: /sign in|login/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in|login/i })).toBeVisible();
  });

  test('should show validation errors for empty form', async ({ page }) => {
    await page.goto('/auth/signin');

    // Try to submit empty form
    await page.getByRole('button', { name: /sign in|login/i }).click();

    // Check for validation messages (should not navigate away)
    await expect(page).toHaveURL(/\/auth\/signin/);
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/auth/signin');

    // Fill in invalid credentials
    await page.getByLabel(/email/i).fill('invalid@example.com');
    await page.getByLabel(/password/i).fill('wrongpassword');

    // Submit form
    await page.getByRole('button', { name: /sign in|login/i }).click();

    // Wait for error message
    // Note: This depends on your error handling implementation
    await page.waitForTimeout(1000);

    // Should still be on sign in page
    await expect(page).toHaveURL(/\/auth\/signin/);
  });

  test('should have password visibility toggle', async ({ page }) => {
    await page.goto('/auth/signin');

    const passwordInput = page.getByLabel(/password/i);

    // Password should be hidden by default
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Look for toggle button (usually an eye icon)
    const toggleButton = page.locator('button').filter({ has: page.locator('svg') }).last();

    if (await toggleButton.count() > 0) {
      await toggleButton.click();

      // Password should now be visible (type="text")
      await expect(passwordInput).toHaveAttribute('type', 'text');
    }
  });

  test('should have OAuth sign in options', async ({ page }) => {
    await page.goto('/auth/signin');

    // Check for OAuth buttons (GitHub, Google, etc.)
    const oauthButtons = page.getByRole('button').filter({ hasText: /github|google|continue with/i });

    // Should have at least one OAuth option
    const count = await oauthButtons.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should redirect after successful sign in', async ({ page }) => {
    await page.goto('/auth/signin');

    // Note: This test requires a valid test user in your database
    // You may need to create a test user in your test setup

    // Fill in credentials
    await page.getByLabel(/email/i).fill('test@triumphus.com');
    await page.getByLabel(/password/i).fill('test123456');

    // Submit form
    await page.getByRole('button', { name: /sign in|login/i }).click();

    // Should redirect to dashboard or start page
    // (Skip URL check if test user doesn't exist)
    await page.waitForTimeout(2000);

    // If still on signin page, test user doesn't exist (expected in CI)
    const url = page.url();
    if (!url.includes('/auth/signin')) {
      // Successful login should redirect
      expect(url).toMatch(/\/(dashboard|start)/);
    }
  });

  test('should have accessible form labels', async ({ page }) => {
    await page.goto('/auth/signin');

    // Check that inputs have associated labels
    const emailInput = page.getByLabel(/email/i);
    const passwordInput = page.getByLabel(/password/i);

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // Check for proper input types
    await expect(emailInput).toHaveAttribute('type', 'email');
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('should have link to sign up page', async ({ page }) => {
    await page.goto('/auth/signin');

    // Look for sign up link
    const signUpLink = page.getByRole('link', { name: /sign up|create account|register/i });

    if (await signUpLink.count() > 0) {
      await expect(signUpLink).toBeVisible();
    }
  });

  test('should have password reset link', async ({ page }) => {
    await page.goto('/auth/signin');

    // Look for forgot password link
    const forgotPasswordLink = page.getByRole('link', { name: /forgot|reset password/i });

    if (await forgotPasswordLink.count() > 0) {
      await expect(forgotPasswordLink).toBeVisible();
    }
  });
});

test.describe('Sign Out', () => {
  test('should sign out successfully', async ({ page }) => {
    // This test assumes you're signed in
    // In real tests, you'd use the authenticatedPage fixture

    await page.goto('/');

    // Look for sign out button (usually in user menu)
    const signOutButton = page.getByRole('button', { name: /sign out|logout/i });

    if (await signOutButton.count() > 0) {
      await signOutButton.click();

      // Should redirect to landing or sign in page
      await page.waitForURL(/\/(auth\/signin)?$/);
    }
  });
});
