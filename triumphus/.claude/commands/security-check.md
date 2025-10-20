---
description: Audit codebase for security vulnerabilities
---

Perform a focused security audit of the Triumphus codebase, following the security requirements from CLAUDE.md.

**Security Audit Areas:**

## 1. CSRF Protection
- Scan all API routes in `app/api/**`
- Verify mutating operations (POST, PUT, DELETE, PATCH) check x-csrf-token
- Check if CSRF helper exists and is properly used
- Report: Routes missing CSRF protection

## 2. Input Validation (Zod)
- Audit all API route handlers
- Verify every request body/query is validated with Zod
- Check for proper error handling (400 responses)
- Look for raw `req.body` usage without validation
- Report: Routes with missing or weak validation

## 3. Authorization (AuthZ)
- Review company/org-scoped operations
- Verify membership checks before data access
- Check session validation
- Look for privilege escalation risks
- Report: Authorization gaps

## 4. Secrets & Environment Variables
- Scan for hardcoded secrets or API keys
- Verify .env.example exists and is up to date
- Check that secrets are never logged or echoed
- Report: Secret management issues

## 5. SSE (Server-Sent Events)
- If SSE is implemented, verify user has access to company before subscribing
- Check for information leakage through SSE streams
- Report: SSE security issues

## 6. Data Exposure
- Check for PII in logs
- Verify Sentry redaction if configured
- Look for overly verbose error messages
- Check database queries for N+1 or over-fetching
- Report: Data leakage risks

## 7. Dependencies
- Check for known vulnerabilities in package.json
- Suggest running `npm audit`
- Report: Vulnerable dependencies

**Output Format:**
For each vulnerability:
- **Severity:** Critical/High/Medium/Low
- **Category:** CSRF/Validation/AuthZ/Secrets/etc
- **Location:** File path and line number
- **Issue:** Clear description
- **Attack Vector:** How it could be exploited
- **Fix:** Specific remediation steps with code examples
- **Priority:** Immediate/This Sprint/Next Sprint

Prioritize Critical and High severity issues. Provide actionable fixes with minimal diffs.
