# E2E Testing with Playwright

This directory contains end-to-end tests for Triumphus using Playwright.

## Prerequisites

```bash
# Install Playwright browsers
npx playwright install
```

## Running Tests

### Run all tests

```bash
npm run test:e2e
```

### Run tests in UI mode (interactive)

```bash
npm run test:e2e:ui
```

### Run tests in headed mode (see browser)

```bash
npm run test:e2e:headed
```

### Run specific test file

```bash
npx playwright test landing.spec.ts
```

### Run tests for specific browser

```bash
npx playwright test --project=chromium
```

## Test Structure

```
tests/e2e/
├── fixtures.ts              # Shared test utilities and authenticated contexts
├── landing.spec.ts          # Landing page tests
├── auth.spec.ts             # Authentication flow tests
├── project-creation.spec.ts # Project creation tests
└── README.md                # This file
```

## Writing Tests

### Basic Test Example

```typescript
import { test, expect } from '@playwright/test';

test('should load homepage', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Triumphus/);
});
```

### Authenticated Test Example

```typescript
import { test, expect } from './fixtures';

test('should access dashboard', async ({ authenticatedPage: page }) => {
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
});
```

### Creating Test User

For authenticated tests, you'll need a test user in your database:

```sql
-- Create test user (run this in your database)
INSERT INTO users (id, email, password, name)
VALUES (
  'test-user-id',
  'test@triumphus.com',
  '$2a$10$...', -- hashed password for 'test123456'
  'Test User'
);
```

Alternatively, use the sign-up flow in your test setup.

## Test Categories

### Critical Paths (Always Run)

1. **Landing Page** (`landing.spec.ts`)
   - Page loads successfully
   - CTA buttons work
   - Navigation works
   - No console errors

2. **Authentication** (`auth.spec.ts`)
   - Sign in with valid credentials
   - Sign in with invalid credentials
   - OAuth flows
   - Sign out

3. **Project Creation** (`project-creation.spec.ts`)
   - Create new project
   - View project building page
   - Check agent activity
   - Verify outputs

### Best Practices

1. **Use Page Object Model for complex flows**

```typescript
class DashboardPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/dashboard');
  }

  async getProjects() {
    return this.page.locator('[data-testid="project-card"]');
  }

  async createProject(name: string) {
    await this.page.click('[data-testid="create-project-btn"]');
    await this.page.fill('input[name="name"]', name);
    await this.page.click('button[type="submit"]');
  }
}
```

2. **Use data-testid for stable selectors**

```typescript
// Component
<button data-testid="submit-btn">Submit</button>

// Test
await page.click('[data-testid="submit-btn"]');
```

3. **Wait for network idle for dynamic content**

```typescript
await page.goto('/dashboard', { waitUntil: 'networkidle' });
```

4. **Use appropriate assertions**

```typescript
// Good: Wait for element to be visible
await expect(page.locator('.message')).toBeVisible();

// Avoid: Checking if element exists (might be hidden)
const el = await page.locator('.message');
expect(el).toBeTruthy();
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright Browsers
        run: npx playwright install --with-deps

      - name: Run E2E tests
        run: npm run test:e2e
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          NEXTAUTH_SECRET: ${{ secrets.NEXTAUTH_SECRET }}

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## Debugging

### Debug specific test

```bash
npx playwright test auth.spec.ts --debug
```

### View test report

```bash
npx playwright show-report
```

### Take screenshots during test

```typescript
await page.screenshot({ path: 'screenshot.png' });
```

### Slow down test execution

```typescript
test.use({ slowMo: 1000 }); // Slow down by 1 second between actions
```

## Common Issues

### Test flakiness

If tests are flaky:

1. Add explicit waits:
   ```typescript
   await page.waitForSelector('.element');
   await page.waitForLoadState('networkidle');
   ```

2. Increase timeout:
   ```typescript
   test('slow test', async ({ page }) => {
     test.setTimeout(60000); // 60 seconds
   });
   ```

3. Use retry logic:
   ```typescript
   await expect(async () => {
     await page.click('button');
     await expect(page.locator('.success')).toBeVisible();
   }).toPass({ timeout: 10000 });
   ```

### Database state

For tests that modify database:

1. Use transactions and rollback
2. Create isolated test database
3. Clean up after each test:

```typescript
test.afterEach(async () => {
  // Delete test data
  await prisma.project.deleteMany({ where: { userId: 'test-user-id' } });
});
```

## Performance

Track test execution time:

```bash
npx playwright test --reporter=html,line
```

Optimize slow tests:
1. Reduce `waitForTimeout` calls
2. Use `waitForLoadState` instead
3. Run tests in parallel (default)
4. Use shared authentication state

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Debugging Guide](https://playwright.dev/docs/debug)
- [CI/CD Integration](https://playwright.dev/docs/ci)
