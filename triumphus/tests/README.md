# E2E Tests for Triumphus

Comprehensive end-to-end tests using Playwright for the Triumphus application.

## Overview

This test suite covers:
- **Authentication flows** - Sign in, sign out, session management
- **CSRF protection** - Token validation on mutating requests
- **Rate limiting** - API abuse prevention and tier enforcement
- **Protected routes** - Authorization and access control
- **Project creation** - Core business logic

## Test Structure

```
tests/
├── e2e/
│   ├── fixtures/
│   │   └── auth.ts              # Authenticated page fixture
│   ├── helpers/
│   │   └── api.ts               # API request utilities
│   ├── auth.spec.ts             # Authentication tests
│   ├── csrf-protection.spec.ts  # CSRF token validation
│   ├── rate-limiting.spec.ts    # Rate limit enforcement
│   ├── protected-routes.spec.ts # Access control tests
│   ├── project-creation.spec.ts # Project workflows
│   └── landing.spec.ts          # Public pages
└── README.md                    # This file
```

## Prerequisites

### 1. Install Dependencies

```bash
npm install
npx playwright install
```

### 2. Environment Setup

Create `.env.test` or `.env.local`:

```bash
# Test user credentials (required for authenticated tests)
TEST_USER_EMAIL=test@triumphus.com
TEST_USER_PASSWORD=test123456

# Database (use test database)
DATABASE_URL=postgresql://...

# Optional: Upstash Redis (for rate limiting tests)
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# Optional: Other services
NEXT_PUBLIC_SENTRY_DSN=...
```

### 3. Test User Setup

Create a test user in your database:

```sql
INSERT INTO "User" (id, email, "hashedPassword", name, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'test@triumphus.com',
  -- Hash of 'test123456' using bcrypt
  '$2a$10$...',
  'Test User',
  NOW(),
  NOW()
);
```

Or use your sign-up flow to create the test user.

## Running Tests

### Run All Tests

```bash
npm run e2e
```

### Run Specific Test File

```bash
npx playwright test tests/e2e/csrf-protection.spec.ts
```

### Run Tests in UI Mode (Interactive)

```bash
npx playwright test --ui
```

### Run Tests in a Specific Browser

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Run Tests in Headed Mode (See Browser)

```bash
npx playwright test --headed
```

### Run Tests with Debug

```bash
npx playwright test --debug
```

## Test Categories

### 1. CSRF Protection Tests

**File**: `csrf-protection.spec.ts`

Tests CSRF token validation on all mutating endpoints (POST, PATCH, DELETE).

**What's Tested**:
- CSRF token endpoint availability
- Request acceptance with valid tokens
- Request rejection without tokens
- Request rejection with invalid tokens
- Token reusability within expiry

**Run**:
```bash
npx playwright test tests/e2e/csrf-protection.spec.ts
```

### 2. Rate Limiting Tests

**File**: `rate-limiting.spec.ts`

Tests rate limiting enforcement across different API tiers.

**What's Tested**:
- Rate limit header presence
- Limit enforcement (requires Redis)
- Different tiers (API: 100/min, AI: 10/min, Payment: 10/hour)
- Error responses (429 with retry-after)
- Fallback behavior without Redis

**Run**:
```bash
npx playwright test tests/e2e/rate-limiting.spec.ts
```

**Note**: Some tests are marked `.skip()` because they:
- Make many requests (expensive)
- Require Upstash Redis configuration
- May trigger actual AI/payment operations

To run skipped tests:
```bash
npx playwright test tests/e2e/rate-limiting.spec.ts --grep-invert="skip"
```

### 3. Protected Routes Tests

**File**: `protected-routes.spec.ts`

Tests authentication requirements and access control.

**What's Tested**:
- Unauthenticated redirect to sign-in
- Authenticated access to protected pages
- API authorization
- Session persistence
- Project ownership verification

**Run**:
```bash
npx playwright test tests/e2e/protected-routes.spec.ts
```

### 4. Authentication Tests

**File**: `auth.spec.ts`

Tests sign-in, sign-up, and sign-out flows.

**Run**:
```bash
npx playwright test tests/e2e/auth.spec.ts
```

## Test Utilities

### Authenticated Page Fixture

Use for tests that require authentication:

```typescript
import { test, expect } from './fixtures/auth';

test('should access protected route', async ({ authenticatedPage }) => {
  await authenticatedPage.goto('/dashboard');
  // Test authenticated behavior
});
```

### API Request Helpers

Make API requests with automatic CSRF token handling:

```typescript
import {
  makeAuthenticatedRequest,
  getCsrfToken,
  isRateLimited,
} from './helpers/api';

// Make CSRF-protected POST request
const response = await makeAuthenticatedRequest(
  page,
  'POST',
  '/api/user/projects',
  {
    body: { name: 'Test Project' }
  }
);

// Check if rate limited
if (isRateLimited(response)) {
  console.log('Rate limited!');
}
```

## CI/CD Integration

### GitHub Actions

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run build
      - run: npm run e2e
        env:
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
          TEST_USER_EMAIL: ${{ secrets.TEST_USER_EMAIL }}
          TEST_USER_PASSWORD: ${{ secrets.TEST_USER_PASSWORD }}
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## Debugging Tests

### 1. Use UI Mode

```bash
npx playwright test --ui
```

This opens an interactive UI where you can:
- Run tests step by step
- See browser interactions
- Debug failures visually

### 2. Use Debug Mode

```bash
npx playwright test --debug
```

Opens Playwright Inspector for step-by-step debugging.

### 3. Check Screenshots

On failure, screenshots are automatically saved to:
```
test-results/
└── [test-name]/
    └── test-failed-1.png
```

### 4. Check Videos

Failed test videos are saved to:
```
test-results/
└── [test-name]/
    └── video.webm
```

### 5. Check Traces

View detailed trace files:
```bash
npx playwright show-trace test-results/[test-name]/trace.zip
```

## Writing New Tests

### Test Structure

```typescript
import { test, expect } from '@playwright/test';
// Or use authenticated fixture:
// import { test, expect } from './fixtures/auth';

test.describe('Feature Name', () => {
  test('should do something', async ({ page }) => {
    // Arrange
    await page.goto('/some-page');

    // Act
    await page.getByRole('button', { name: 'Click Me' }).click();

    // Assert
    await expect(page.getByText('Success')).toBeVisible();
  });
});
```

### Best Practices

1. **Use Semantic Selectors**
   ```typescript
   // Good
   page.getByRole('button', { name: 'Submit' })
   page.getByLabel('Email')

   // Avoid
   page.locator('.submit-btn')
   page.locator('#email-input')
   ```

2. **Wait for Network Idle**
   ```typescript
   await page.goto('/page', { waitUntil: 'networkidle' });
   ```

3. **Use Test Fixtures**
   ```typescript
   // For authenticated tests
   test('test name', async ({ authenticatedPage }) => {
     // Use authenticatedPage instead of page
   });
   ```

4. **Clean Up Test Data**
   ```typescript
   test.afterEach(async () => {
     // Delete test projects
     // Clear test data
   });
   ```

5. **Skip Expensive Tests**
   ```typescript
   test.skip('expensive test', async ({ page }) => {
     // This test makes 100+ requests
   });
   ```

## Troubleshooting

### Test User Not Found

**Error**: "Invalid credentials" or redirects to sign-in

**Solution**: Create test user in database or update `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` in environment.

### Rate Limiting Tests Fail

**Error**: Expected rate limiting but all requests succeeded

**Solution**:
- Check if `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured
- Rate limiting falls back to allowing all requests without Redis
- This is expected behavior in development

### CSRF Tests Fail

**Error**: Expected 403 but got 200

**Solution**:
- Ensure dev server is running (`npm run dev`)
- Check that CSRF protection is enabled on the endpoint
- Verify endpoint is using `withAuth` middleware

### Timeout Errors

**Error**: Test timeout after 30 seconds

**Solution**:
- Increase timeout in `playwright.config.ts`
- Check if dev server is running
- Verify network connectivity

### Database Connection Errors

**Error**: "Can't reach database server"

**Solution**:
- Ensure `DATABASE_URL` is set correctly
- Check database is running
- Verify network connectivity to database

## Performance Tips

1. **Run Tests in Parallel**
   ```bash
   npx playwright test --workers=4
   ```

2. **Run Only Changed Tests**
   ```bash
   npx playwright test --only-changed
   ```

3. **Use Faster Browsers**
   ```bash
   # Chromium is fastest
   npx playwright test --project=chromium
   ```

4. **Skip Slow Tests in Development**
   Mark expensive tests with `.skip()` and run them only in CI.

## Test Coverage

Current coverage:
- ✅ Authentication (sign in, sign out)
- ✅ CSRF protection (15+ test cases)
- ✅ Rate limiting (10+ test cases)
- ✅ Protected routes (10+ test cases)
- ✅ Project creation
- ✅ Landing page

Future additions:
- [ ] Payment flows (Stripe)
- [ ] Email verification
- [ ] Password reset
- [ ] User settings management
- [ ] AI agent execution
- [ ] File uploads

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [API Reference](https://playwright.dev/docs/api/class-playwright)
- [Test Fixtures](https://playwright.dev/docs/test-fixtures)

---

**Happy Testing!** 🧪
