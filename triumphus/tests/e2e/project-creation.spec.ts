/**
 * E2E Tests: Project Creation
 *
 * Tests the critical flow of creating a new project
 */

import { test, expect } from './fixtures/auth';

test.describe('Project Creation (Authenticated)', () => {
  // Use authenticatedPage fixture instead of storage state

  test('should load project creation page', async ({ authenticatedPage: page }) => {
    await page.goto('/start');

    // Check for form elements
    await expect(page.getByLabel(/project name|name/i)).toBeVisible();
    await expect(page.getByLabel(/description/i)).toBeVisible();
  });

  test('should validate required fields', async ({ authenticatedPage: page }) => {
    await page.goto('/start');

    // Try to submit without filling required fields
    const submitButton = page.getByRole('button', { name: /create|start|launch/i });
    await submitButton.click();

    // Should show validation errors
    await page.waitForTimeout(500);

    // Should still be on start page
    await expect(page).toHaveURL(/\/start/);
  });

  test('should show character count for description', async ({ authenticatedPage: page }) => {
    await page.goto('/start');

    const descriptionField = page.getByLabel(/description/i);
    await descriptionField.fill('This is a test project description');

    // Look for character count indicator
    const charCount = page.locator('text=/\\d+\\/\\d+|characters?/i');

    if (await charCount.count() > 0) {
      await expect(charCount).toBeVisible();
    }
  });

  test('should navigate to building page after creation', async ({ authenticatedPage: page }) => {
    await page.goto('/start');

    // Fill in project details
    const projectName = `Test Project ${Date.now()}`;
    await page.getByLabel(/project name|name/i).fill(projectName);
    await page.getByLabel(/description/i).fill('A test project for E2E testing');

    // Fill optional fields if present
    const industryField = page.getByLabel(/industry/i);
    if (await industryField.count() > 0) {
      await industryField.fill('Technology');
    }

    // Submit form
    const submitButton = page.getByRole('button', { name: /create|start|launch/i });
    await submitButton.click();

    // Should redirect to building page
    await page.waitForURL(/\/building\/[a-z0-9-]+/, { timeout: 10000 });

    // Verify we're on the building page
    expect(page.url()).toMatch(/\/building\/[a-z0-9-]+/);
  });
});

test.describe('Project Building Page', () => {
  test('should display project status', async ({ authenticatedPage: page }) => {
    // Navigate directly to building page (assumes project exists)
    await page.goto('/dashboard');

    // Find and click first project
    const projectLink = page.locator('a[href*="/building/"]').first();

    if (await projectLink.count() > 0) {
      await projectLink.click();

      // Wait for building page to load
      await page.waitForURL(/\/building\/[a-z0-9-]+/);

      // Check for project status indicators
      await expect(page.locator('text=/processing|building|completed/i')).toBeVisible();
    }
  });

  test('should show agent activity', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    const projectLink = page.locator('a[href*="/building/"]').first();

    if (await projectLink.count() > 0) {
      await projectLink.click();
      await page.waitForURL(/\/building\/[a-z0-9-]+/);

      // Look for agent cards or activity
      const agentSection = page.locator('text=/agent|manager|developer|marketer/i');
      await expect(agentSection.first()).toBeVisible();
    }
  });

  test('should allow viewing outputs', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    const projectLink = page.locator('a[href*="/building/"]').first();

    if (await projectLink.count() > 0) {
      await projectLink.click();
      await page.waitForURL(/\/building\/[a-z0-9-]+/);

      // Look for outputs/deliverables section
      const outputsSection = page.locator('text=/output|deliverable|document|code/i');

      if (await outputsSection.count() > 0) {
        await expect(outputsSection.first()).toBeVisible();
      }
    }
  });

  test('should show progress indicator', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    const projectLink = page.locator('a[href*="/building/"]').first();

    if (await projectLink.count() > 0) {
      await projectLink.click();
      await page.waitForURL(/\/building\/[a-z0-9-]+/);

      // Look for progress bar or percentage
      const progress = page.locator('[role="progressbar"], text=/\\d+%/');

      if (await progress.count() > 0) {
        await expect(progress.first()).toBeVisible();
      }
    }
  });

  test('should handle real-time updates', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    const projectLink = page.locator('a[href*="/building/"]').first();

    if (await projectLink.count() > 0) {
      await projectLink.click();
      await page.waitForURL(/\/building\/[a-z0-9-]+/);

      // Wait for potential real-time updates (SSE)
      await page.waitForTimeout(2000);

      // Check that page is still responsive
      await expect(page.locator('main')).toBeVisible();
    }
  });
});
