# Testing Setup Guide

Quick guide to set up your account for testing Week 1 features.

---

## Current Situation

✅ **What's Already Working**:
- Database connected (Supabase)
- Authentication configured (NextAuth)
- Development server running (http://localhost:3001)
- All APIs functional

❌ **What Needs Setup**:
- User account with proper subscription tier
- Default "free" tier has **0 code executions** (won't work for testing)

---

## Problem: Subscription Tier for Code Execution

From `lib/tools/CodeExecutionTool.ts`, here are the limits:

| Tier | Code Executions/Month | Status |
|------|----------------------|--------|
| **FREE** (default) | **0** | ❌ Can't test code execution |
| **STARTER** | 20 | ✅ Good for testing |
| **PROFESSIONAL** | 100 | ✅ Best for testing |
| **AGENCY** | 1000 | ✅ Full features |

**Your new account will default to FREE tier = no code execution!**

---

## Solution Options

### Option A: Manual Database Update (Quick & Easy)

**Best for testing** - Directly upgrade your account to PROFESSIONAL tier.

#### Steps:

1. **Create your account first**:
   - Go to http://localhost:3001
   - Sign up with email/password
   - Note your email address

2. **Run this script to upgrade**:

```bash
cd triumphus
npx tsx scripts/upgrade-user-tier.ts YOUR_EMAIL professional
```

I'll create this script for you now.

---

### Option B: Configure Stripe (Production Setup)

If you want to test the full payment flow:

1. **Get Stripe API keys**:
   - Go to https://dashboard.stripe.com/test/apikeys
   - Copy Test keys (not Live keys)

2. **Update .env.local**:
```env
STRIPE_SECRET_KEY="sk_test_YOUR_SECRET_KEY"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_YOUR_PUBLIC_KEY"
STRIPE_WEBHOOK_SECRET="whsec_YOUR_WEBHOOK_SECRET"
```

3. **Create price IDs** in Stripe Dashboard:
   - Starter: $49/month
   - Pro: $99/month
   - Agency: $299/month

4. **Update price IDs in .env.local**:
```env
STRIPE_STARTER_PRICE_ID="price_xxxxx"
STRIPE_PRO_PRICE_ID="price_xxxxx"
STRIPE_AGENCY_PRICE_ID="price_xxxxx"
```

⚠️ **Note**: This is more complex and not needed just for testing code execution.

---

## Recommendation

**Use Option A** - It's faster and lets you test immediately:

1. ✅ Create account in browser
2. ✅ Run upgrade script
3. ✅ Start testing code execution
4. ✅ Test agent workflows

You can set up Stripe later for production testing.

---

## After Upgrading

Once upgraded to PROFESSIONAL tier, you'll have:

- ✅ 100 code executions/month
- ✅ Access to 14 programming languages
- ✅ 10 second max execution time
- ✅ 256MB memory limit
- ✅ Full agent workflow testing

---

## Testing Checklist

After account setup:

### 1. Test Code Execution
```javascript
// In browser console (after signing in)
const result = await fetch("/api/code/execute", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    code: "console.log('Hello World');",
    language: "javascript"
  })
}).then(r => r.json())

console.log(result)
// Should see: { success: true, output: { stdout: "Hello World\n", ... } }
```

### 2. Create a Project
- Click "New Project" in dashboard
- Fill in: Name, Description, Target Market, Goals
- Save project

### 3. Test Agent Execution
```javascript
// In browser console (after creating project)
const projectId = "YOUR_PROJECT_ID" // Get from URL

const result = await fetch("/api/agents/execute", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ projectId })
}).then(r => r.json())

console.log(result)
// Should see: { success: true, message: "Agent execution started..." }
```

### 4. Check Execution Status
```javascript
const status = await fetch(`/api/agents/execute?projectId=${projectId}`)
  .then(r => r.json())

console.log(status)
// Should see task queue status
```

---

## What I'll Create Next

I'll create the `scripts/upgrade-user-tier.ts` script so you can:

```bash
# Upgrade any user to any tier
npx tsx scripts/upgrade-user-tier.ts YOUR_EMAIL professional

# Options: free, starter, professional, agency
```

Ready for me to create that script?
