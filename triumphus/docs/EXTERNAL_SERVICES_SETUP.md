# External Services Setup Guide

This guide walks you through setting up the external services required for production deployment of Triumphus.

## Overview

You'll need to set up the following services:
1. **Sentry** (Error Monitoring) - ~15 minutes
2. **Resend** (Email Infrastructure) - ~30 minutes + DNS propagation time
3. **Upstash Redis** (Rate Limiting & Caching) - ~10 minutes

---

## 1. Sentry (Error Monitoring)

Sentry provides real-time error tracking and performance monitoring.

### Setup Steps:

1. **Create Account**
   - Go to https://sentry.io/signup/
   - Sign up with your email or GitHub account
   - Choose the Free plan (14-day trial of paid features, then 5k errors/month free)

2. **Create Project**
   - Click "Create Project"
   - Select **Next.js** as the platform
   - Name it "triumphus-production" (or your preferred name)
   - Click "Create Project"

3. **Get Your DSN**
   - After project creation, you'll see your DSN (Data Source Name)
   - It looks like: `https://xxxxxxxxxxxxx@o000000.ingest.sentry.io/0000000`
   - Copy this - you'll need it for environment variables

4. **Add to Environment Variables**
   - Open `triumphus/.env.local`
   - Add:
   ```env
   NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn_here
   SENTRY_ORG=your_org_slug
   SENTRY_PROJECT=triumphus-production
   ```

5. **Verify Setup**
   - After I implement the Sentry integration, you'll be able to test it
   - I'll create a test error endpoint that you can trigger to verify

### Estimated Cost: FREE
- 5,000 errors/month
- 10,000 performance units/month
- Should be sufficient for early production

---

## 2. Resend (Email Infrastructure)

Resend provides transactional email with great deliverability.

### Setup Steps:

1. **Create Account**
   - Go to https://resend.com/signup
   - Sign up with your email
   - Free plan: 100 emails/day, 3,000 emails/month

2. **Verify Your Email**
   - Check your inbox for verification email
   - Click the verification link

3. **Add Your Domain**
   - Go to "Domains" in the dashboard
   - Click "Add Domain"
   - Enter your domain (e.g., `triumphus.com`)
   - You'll see DNS records that need to be added

4. **Configure DNS Records** (CRITICAL for deliverability)

   You'll need to add these DNS records to your domain registrar (e.g., Cloudflare, Namecheap, GoDaddy):

   **SPF Record** (Type: TXT)
   ```
   Name: @
   Value: v=spf1 include:_spf.resend.com ~all
   ```

   **DKIM Records** (Type: TXT)
   ```
   Name: resend._domainkey
   Value: [Provided by Resend - copy exactly as shown]
   ```

   **DMARC Record** (Type: TXT) - OPTIONAL but recommended
   ```
   Name: _dmarc
   Value: v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com
   ```

   **Note**: DNS propagation can take 1-72 hours. Resend will show verification status.

5. **Get Your API Key**
   - Go to "API Keys" in Resend dashboard
   - Click "Create API Key"
   - Name it "triumphus-production"
   - Select "Sending access" permission
   - Copy the API key (starts with `re_`)
   - **IMPORTANT**: Save this immediately - you can't view it again!

6. **Set "From" Email**
   - Decide on your sender email (e.g., `hello@triumphus.com` or `noreply@triumphus.com`)
   - This email will be used for all transactional emails

7. **Add to Environment Variables**
   ```env
   RESEND_API_KEY=re_your_api_key_here
   EMAIL_FROM=hello@yourdomain.com
   ```

8. **Testing**
   - After I implement the email templates, I'll create a test endpoint
   - You can trigger a test email to verify deliverability
   - Check spam folder if you don't see it initially

### Estimated Cost: FREE (initially)
- Free: 3,000 emails/month, 100/day
- When you scale: $20/month for 50,000 emails

### Alternative: SendGrid
If you prefer SendGrid instead:
1. Go to https://sendgrid.com/
2. Sign up for free tier (100 emails/day)
3. Get API key from Settings → API Keys
4. Use environment variable: `SENDGRID_API_KEY`

---

## 3. Upstash Redis (Rate Limiting & Caching)

Upstash provides serverless Redis with REST API - perfect for Vercel/Next.js.

### Setup Steps:

1. **Create Account**
   - Go to https://upstash.com/
   - Sign up with email or GitHub
   - Free tier: 10,000 commands/day

2. **Create Redis Database**
   - Click "Create Database"
   - Name: `triumphus-rate-limit`
   - Type: **Regional** (cheaper and sufficient)
   - Region: Choose closest to your users (e.g., `eu-central-1` for Europe)
   - Eviction: Enable (recommended)
   - Click "Create"

3. **Get Credentials**
   - After creation, click on your database
   - You'll see:
     - **UPSTASH_REDIS_REST_URL**: `https://your-instance.upstash.io`
     - **UPSTASH_REDIS_REST_TOKEN**: Long token string
   - Click "Copy" buttons to copy these values

4. **Add to Environment Variables**
   ```env
   UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your_token_here
   ```

5. **Testing**
   - After I implement rate limiting, you can test it by:
   - Making multiple rapid API requests
   - You should see 429 (Too Many Requests) after hitting the limit

### Estimated Cost: FREE
- 10,000 commands/day
- 256 MB storage
- Should be sufficient for early production
- When scaling: Pay-as-you-go at $0.2 per 100k requests

---

## Complete Environment Variables Template

After setting up all services, your `.env.local` should include:

```env
# Existing variables (keep these)
DATABASE_URL="your_supabase_postgres_url"
DIRECT_URL="your_supabase_direct_url"
NEXTAUTH_SECRET="your_nextauth_secret"
NEXTAUTH_URL="http://localhost:3000"
GITHUB_CLIENT_ID="your_github_client_id"
GITHUB_CLIENT_SECRET="your_github_client_secret"
OPENAI_API_KEY="your_openai_key"
GOOGLE_AI_API_KEY="your_google_key"

# NEW: Error Monitoring
NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@o000000.ingest.sentry.io/0000000
SENTRY_ORG=your_org_slug
SENTRY_PROJECT=triumphus-production

# NEW: Email Infrastructure
RESEND_API_KEY=re_your_api_key_here
EMAIL_FROM=hello@yourdomain.com

# NEW: Rate Limiting & Caching
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token_here
```

---

## For Vercel Deployment

When deploying to Vercel, you'll need to add these environment variables:

1. Go to your Vercel project
2. Settings → Environment Variables
3. Add all the variables above (except `NEXTAUTH_URL` - Vercel sets this automatically)
4. Make sure to add them for **Production**, **Preview**, and **Development** environments

---

## What Happens Next?

Once you've set up these services and added the environment variables:

1. **I'll implement**:
   - Sentry error tracking integration
   - Email templates and sending functions
   - Rate limiting middleware
   - Caching strategy with Redis
   - Health check endpoint that verifies all services

2. **You'll be able to**:
   - Monitor errors in real-time via Sentry dashboard
   - Send transactional emails (welcome, password reset, etc.)
   - Protect your API from abuse with rate limits
   - Improve performance with Redis caching

3. **We'll test**:
   - Trigger a test error → Check Sentry
   - Send a test email → Check inbox
   - Make rapid API calls → Verify rate limiting

---

## Priority Order

If you can't set everything up immediately, prioritize in this order:

1. **Sentry** (30 min) - Critical for monitoring production issues
2. **Upstash Redis** (15 min) - Critical for rate limiting (prevents API abuse)
3. **Resend** (30 min + DNS wait) - Important for user communication

---

## Need Help?

Common issues and solutions:

**Sentry DSN not working?**
- Make sure you copied the entire DSN including `https://`
- Check that NEXT_PUBLIC_ prefix is included (required for client-side access)

**Emails going to spam?**
- DNS records not verified yet (wait up to 72 hours)
- Start with `p=none` in DMARC, change to `p=quarantine` after testing
- Warm up your domain by sending low volume initially

**Redis connection failing?**
- Check that you copied both URL and TOKEN
- Verify no trailing spaces in environment variables
- Ensure you selected REST API (not regular Redis protocol)

---

## Timeline

- **Sentry**: 15 minutes
- **Upstash Redis**: 10 minutes
- **Resend**: 30 minutes + 1-72 hours for DNS
- **Total active work**: ~1 hour
- **Total calendar time**: 1-3 days (due to DNS propagation)

You can work on these in parallel and let me know once the environment variables are ready!
