---
description: Review recent changes for security, types, and best practices
---

Perform a comprehensive code review of recent changes, focusing on security, TypeScript quality, and architectural best practices.

**Review Checklist:**

## 1. Security
- [ ] CSRF protection on all mutating routes
- [ ] Zod validation on all API inputs
- [ ] Authorization checks (org/company membership)
- [ ] No secrets or PII in logs
- [ ] Input sanitization for user content
- [ ] Rate limiting considerations

## 2. TypeScript Quality
- [ ] Strict typing (no `any` without justification)
- [ ] Type inference from Zod schemas
- [ ] Proper error types
- [ ] Null safety
- [ ] Type exports for shared types

## 3. Architecture & Standards
- [ ] Follows Next.js 14 App Router patterns
- [ ] Proper use of server/client components
- [ ] Minimal client bundle size
- [ ] Accessibility (keyboard nav, ARIA)
- [ ] Performance (LCP, CLS considerations)
- [ ] Error handling patterns

## 4. Testing
- [ ] Unit tests for business logic
- [ ] E2E tests for user flows
- [ ] Test coverage for edge cases

## 5. Code Quality
- [ ] DRY principles followed
- [ ] Proper separation of concerns
- [ ] Clear naming conventions
- [ ] Comments only where needed
- [ ] No dead code

**Output Format:**
For each issue found:
- Severity: Critical/High/Medium/Low
- File and line number
- Issue description
- Recommended fix (with diff if applicable)
- Risk if not addressed

Prioritize critical security issues first.
