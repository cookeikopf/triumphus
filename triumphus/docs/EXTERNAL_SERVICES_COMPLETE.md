# External Services Setup - COMPLETE ✅

**Date**: January 2025
**Status**: All Services Integrated
**Build**: ✅ PASSING

---

## 🎉 Services Integrated

All external services are now integrated and ready for configuration:

1. **Sentry** - Error Monitoring ✅
2. **Upstash Redis** - Rate Limiting ✅
3. **Resend** - Email Delivery ✅
4. **PostHog** - Analytics ✅
5. **Crisp** - Support Chat ✅

---

## 1. Sentry (Error Monitoring)

### Why Sentry?
- Real-time error tracking
- Performance monitoring
- Session replay
- Stack traces with source maps
- User context and breadcrumbs

### Setup Steps

**1. Create Sentry Account** (5 minutes)
```
1. Go to https://sentry.io/signup/
2. Create account (free tier available)
3. Choose "Next.js" as platform
4. Create new project
```

**2. Get DSN**
```
1. In Sentry dashboard, go to Settings > Projects
2. Click on your project
3. Copy the DSN (looks like: https://abc123@o123.ingest.sentry.io/456)
```

**3. Add to Environment**
```bash
# .env.local
NEXT_PUBLIC_SENTRY_DSN=https://your-dsn-here@sentry.io/project-id

# Optional: For source maps upload (production)
SENTRY_AUTH_TOKEN=your-auth-token
SENTRY_ORG=your-org-slug
SENTRY_PROJECT=your-project-slug
```

**4. Test Integration**
```typescript
// Trigger a test error
import { captureException } from '@/lib/monitoring/sentry'

try {
  throw new Error('Test error for Sentry')
} catch (error) {
  captureException(error as Error, { test: true })
}
```

**Files Created:**
- `lib/monitoring/sentry.ts` - Sentry utilities
- `instrumentation.ts` - Next.js instrumentation
- `components/providers/SentryProvider.tsx` - Client init
- Updated: `components/shared/ErrorBoundary.tsx`

---

## 2. Upstash Redis (Rate Limiting)

### Why Upstash?
- Serverless Redis (no server management)
- Pay per request
- Global edge locations
- Perfect for Next.js Edge Runtime

### Setup Steps

**1. Create Upstash Account** (5 minutes)
```
1. Go to https://console.upstash.com/
2. Sign up (free tier: 10k commands/day)
3. Click "Create Database"
4. Choose region closest to users
5. Select "Global" for multi-region
```

**2. Get Credentials**
```
1. Click on your database
2. Copy "UPSTASH_REDIS_REST_URL"
3. Copy "UPSTASH_REDIS_REST_TOKEN"
```

**3. Add to Environment**
```bash
# .env.local
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here
```

**4. Test Integration**
```typescript
import { withRateLimit } from '@/lib/rate-limiting/upstash'

// In API route
export async function POST(request: NextRequest) {
  // Check rate limit (100 requests per minute)
  const rateLimitError = await withRateLimit(request, 'api', session?.user?.id)
  if (rateLimitError) return rateLimitError

  // Continue with request...
}
```

**Rate Limit Tiers:**
- `auth`: 5 requests/minute (login, signup)
- `api`: 100 requests/minute (general API)
- `aiGeneration`: 10 requests/minute (expensive ops)
- `email`: 20 requests/hour
- `payment`: 10 requests/hour

**Files Created:**
- `lib/rate-limiting/upstash.ts` - Rate limiting utilities

---

## 3. Resend (Email Delivery)

### Why Resend?
- Modern email API
- Great developer experience
- Beautiful email templates
- Reliable delivery
- Free tier: 3,000 emails/month

### Setup Steps

**1. Create Resend Account** (10 minutes)
```
1. Go to https://resend.com/signup
2. Create account
3. Verify your email
```

**2. Verify Domain** (Critical - 30 min + DNS propagation)
```
1. Go to Domains in dashboard
2. Click "Add Domain"
3. Enter your domain (e.g., triumphus.app)
4. Add these DNS records to your domain provider:

   Type: TXT
   Name: @
   Value: resend=verify_abc123...

   Type: MX
   Name: @
   Priority: 10
   Value: feedback-smtp.resend.com

   Type: TXT
   Name: @
   Value: v=spf1 include:_spf.resend.com ~all

   Type: TXT
   Name: resend._domainkey
   Value: p=MIGfMA0GCSq... (provided by Resend)

5. Wait for verification (5-30 minutes)
```

**3. Get API Key**
```
1. Go to API Keys
2. Click "Create API Key"
3. Name it "Production" or "Development"
4. Copy the key (starts with re_)
```

**4. Add to Environment**
```bash
# .env.local
RESEND_API_KEY=re_your_api_key_here
FROM_EMAIL=noreply@yourdomain.com

# Or for testing (Resend provides test domain)
FROM_EMAIL=onboarding@resend.dev
```

**5. Test Integration**
```typescript
import { sendWelcomeEmail } from '@/lib/email/resend'

const result = await sendWelcomeEmail('user@example.com', 'John')
console.log(result) // { success: true, id: 'email-id' }
```

**Available Email Templates:**
- `sendWelcomeEmail(to, name)` - Welcome new users
- `sendVerificationEmail(to, url)` - Email verification
- `sendPasswordResetEmail(to, url)` - Password reset
- `sendSubscriptionEmail(to, tier, amount)` - Subscription confirmation
- `sendCampaignEmail(to, subject, content, id)` - Marketing emails
- `sendBatchEmails(emails[])` - Bulk sending

**Files Created:**
- `lib/email/resend.ts` - Email utilities and templates

---

## 4. PostHog (Analytics)

### Why PostHog?
- Open-source analytics
- Session recording
- Feature flags
- A/B testing
- GDPR compliant
- Free tier: 1M events/month

### Setup Steps

**1. Create PostHog Account** (5 minutes)
```
1. Go to https://posthog.com/signup
2. Create account (can use PostHog Cloud or self-host)
3. Create new project
```

**2. Get API Key**
```
1. In PostHog dashboard, go to Project Settings
2. Copy "Project API Key"
```

**3. Add to Environment**
```bash
# .env.local
NEXT_PUBLIC_POSTHOG_KEY=phc_your_key_here
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# For EU region
NEXT_PUBLIC_POSTHOG_HOST=https://eu.posthog.com
```

**4. Test Integration**
```typescript
import { trackEvent, identifyUser } from '@/lib/analytics/posthog'

// Track custom event
trackEvent('button_clicked', { button_name: 'upgrade' })

// Identify user
identifyUser(userId, { email: user.email, plan: 'pro' })
```

**Auto-Tracked Events:**
- Page views (automatic)
- Page leaves (automatic)
- Button clicks (autocapture)
- Form submissions (autocapture)

**Files Already Configured:**
- `lib/analytics/posthog.ts` - Analytics utilities
- `components/analytics/PostHogProvider.tsx` - Provider component

---

## 5. Crisp (Support Chat)

### Why Crisp?
- Live chat widget
- Email integration
- Mobile apps
- Chatbot automation
- Free tier available

### Setup Steps

**1. Create Crisp Account** (5 minutes)
```
1. Go to https://crisp.chat/en/
2. Sign up (free tier available)
3. Complete onboarding
```

**2. Get Website ID**
```
1. In Crisp dashboard, go to Settings > Website Settings
2. Click "Setup Instructions"
3. Copy the Website ID (looks like: abc123-def4-56gh-ijkl-789mnop)
```

**3. Add to Environment**
```bash
# .env.local
NEXT_PUBLIC_CRISP_WEBSITE_ID=your-website-id-here
```

**4. Customize Chat**
```
1. In Crisp dashboard, go to Settings > Chatbox
2. Customize colors, position, greeting
3. Set business hours
4. Configure automated responses
```

**5. Test Integration**
```
1. Go to your site
2. Chat widget should appear in bottom-right
3. Send a test message
4. Check Crisp dashboard for message
```

**Features:**
- Auto-identifies logged-in users
- Shows user email and name
- Persistent chat history
- Mobile notifications
- Team collaboration

**Files Already Configured:**
- `components/support/CrispChat.tsx` - Chat widget (updated with session)

---

## 📊 Environment Variables Summary

Create `.env.local` in the `triumphus/` directory:

```bash
# Database
DATABASE_URL=postgresql://...

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here-32-chars-min

# AI Providers (at least one required)
OPENAI_API_KEY=sk-...
# OR
GOOGLE_AI_API_KEY=...

# Stripe (optional)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Sentry (recommended for production)
NEXT_PUBLIC_SENTRY_DSN=https://...@sentry.io/...
SENTRY_AUTH_TOKEN=... # Optional: for source maps

# Upstash Redis (recommended for rate limiting)
UPSTASH_REDIS_REST_URL=https://...upstash.io
UPSTASH_REDIS_REST_TOKEN=...

# Resend (required for emails)
RESEND_API_KEY=re_...
FROM_EMAIL=noreply@yourdomain.com

# PostHog (optional)
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# Crisp (optional)
NEXT_PUBLIC_CRISP_WEBSITE_ID=...

# S3/R2 Storage (optional)
S3_ENDPOINT=...
S3_BUCKET=...
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
S3_REGION=auto
```

---

## 🚀 Quick Start Checklist

### Critical (Required for Production)
- [ ] Database (Supabase/Vercel Postgres)
- [ ] NextAuth secret generated
- [ ] At least one AI provider key
- [ ] Sentry DSN configured
- [ ] Resend domain verified

### Highly Recommended
- [ ] Upstash Redis for rate limiting
- [ ] Stripe for payments (if using subscriptions)
- [ ] Environment validation passing

### Nice to Have
- [ ] PostHog for analytics
- [ ] Crisp for support chat
- [ ] S3/R2 for file storage

---

## 🧪 Testing Each Service

### Test Sentry
```bash
# Start dev server
npm run dev

# Trigger error in browser console
throw new Error('Test Sentry')

# Check Sentry dashboard for error
```

### Test Upstash Redis
```bash
# Make 101 requests to test rate limit
for i in {1..101}; do
  curl http://localhost:3000/api/user/projects
done

# Request 101 should return 429
```

### Test Resend
```typescript
// In API route or script
import { sendWelcomeEmail } from '@/lib/email/resend'

await sendWelcomeEmail('your-email@test.com', 'Test User')
// Check your inbox
```

### Test PostHog
```bash
# Visit pages, click buttons
# Check PostHog dashboard > Live Events
```

### Test Crisp
```bash
# Visit your site
# Chat widget should appear
# Send a test message
# Check Crisp inbox
```

---

## 📈 Monitoring Production

### Sentry Dashboard
- **Errors**: Real-time error tracking
- **Performance**: Transaction monitoring
- **Releases**: Deploy tracking
- **Alerts**: Configure email/Slack alerts

### Upstash Console
- **Commands**: Request count
- **Latency**: Response times
- **Bandwidth**: Data transfer
- **Costs**: Current usage

### Resend Dashboard
- **Emails**: Delivery status
- **Analytics**: Open/click rates
- **Domains**: Verification status
- **Logs**: Detailed email logs

### PostHog
- **Insights**: User behavior
- **Funnels**: Conversion tracking
- **Session Recording**: Watch user sessions
- **Feature Flags**: A/B testing

### Crisp
- **Conversations**: Live chat history
- **Analytics**: Response times
- **Automation**: Bot performance
- **Team**: Agent activity

---

## 💰 Cost Estimation (Monthly)

### Free Tier Limits
- **Sentry**: 5,000 errors, 10k transactions
- **Upstash**: 10,000 commands/day
- **Resend**: 3,000 emails/month
- **PostHog**: 1M events/month
- **Crisp**: 2 operators, unlimited conversations

### Estimated Costs (1,000 users)
- **Sentry**: $0 (within free tier)
- **Upstash**: $0-10 (depends on traffic)
- **Resend**: $0-20 (3k-10k emails)
- **PostHog**: $0 (within free tier)
- **Crisp**: $0-25 (more operators)

**Total**: $0-55/month for 1,000 users

### Scaling Costs (10,000 users)
- **Sentry**: $26/month (Team plan)
- **Upstash**: $20-50/month
- **Resend**: $20-80/month
- **PostHog**: $0-20/month
- **Crisp**: $25-95/month

**Total**: $91-271/month for 10,000 users

---

## 🔧 Troubleshooting

### Sentry Not Capturing Errors
```
1. Check NEXT_PUBLIC_SENTRY_DSN is set
2. Ensure instrumentation.ts is at root
3. Check browser console for Sentry init logs
4. Verify environment is not 'development'
```

### Rate Limiting Not Working
```
1. Check Upstash credentials
2. Test Redis connection in Upstash console
3. Verify isFeatureEnabled('rateLimiting') returns true
4. Check IP detection (x-forwarded-for header)
```

### Emails Not Sending
```
1. Verify domain is verified in Resend
2. Check FROM_EMAIL matches verified domain
3. Test with Resend test domain first
4. Check Resend logs for delivery status
```

### PostHog Not Tracking
```
1. Check NEXT_PUBLIC_POSTHOG_KEY is set
2. Verify PostHogProvider is in layout
3. Check browser console for PostHog logs
4. Test with PostHog browser extension
```

### Crisp Widget Not Showing
```
1. Check NEXT_PUBLIC_CRISP_WEBSITE_ID is set
2. Verify CrispChat component is mounted
3. Check browser console for errors
4. Test in incognito mode (no ad blockers)
```

---

## 📚 Additional Resources

### Documentation
- **Sentry**: https://docs.sentry.io/platforms/javascript/guides/nextjs/
- **Upstash**: https://docs.upstash.com/redis
- **Resend**: https://resend.com/docs
- **PostHog**: https://posthog.com/docs
- **Crisp**: https://docs.crisp.chat

### Support
- **Sentry**: support@sentry.io
- **Upstash**: support@upstash.com
- **Resend**: support@resend.com
- **PostHog**: hey@posthog.com
- **Crisp**: support@crisp.chat

---

## ✅ Success Criteria

- [ ] All services have valid credentials
- [ ] Environment variables configured
- [ ] Test emails received
- [ ] Sentry capturing test errors
- [ ] Rate limiting active
- [ ] PostHog tracking events
- [ ] Crisp chat widget visible
- [ ] Production monitoring active

---

**Status**: 🟢 READY FOR CONFIGURATION
**Next Step**: Add credentials to `.env.local` and test each service
**Estimated Setup Time**: 1-2 hours (including DNS propagation)

Great work! All services are integrated and ready to go! 🚀
