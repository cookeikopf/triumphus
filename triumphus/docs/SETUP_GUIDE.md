# Triumphus Setup Guide

Complete setup guide for getting Triumphus up and running.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (or Supabase account)
- Stripe account
- Email service (optional)

---

## 1. Environment Setup

### Copy the environment template
```bash
cp .env.example .env.local
```

### Configure Required Variables

#### Database (Supabase or PostgreSQL)
```env
DATABASE_URL="postgresql://user:password@host:5432/database"
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

#### Authentication (NextAuth)
```env
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
ENCRYPTION_KEY="generate-with-openssl-rand-hex-32"
```

Generate secrets:
```bash
# NEXTAUTH_SECRET
openssl rand -base64 32

# ENCRYPTION_KEY
openssl rand -hex 32
```

#### AI (Google Gemini)
```env
GOOGLE_API_KEY="your-google-ai-studio-key"
```

Get your API key from: https://ai.google.dev/

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Database Setup

### Generate Prisma Client
```bash
npm run db:generate
```

### Push Schema to Database
```bash
npm run db:push
```

Or create a migration:
```bash
npm run db:migrate
```

---

## 4. Stripe Setup

### 1. Get your Stripe keys
- Go to: https://dashboard.stripe.com/apikeys
- Copy your Secret Key and Publishable Key

### 2. Add to .env.local
```env
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..." # Get this after setting up webhooks
```

### 3. Create Stripe Products
```bash
npx tsx scripts/setup-stripe-products.ts
```

This will output price IDs. Add them to your `.env.local`:
```env
STRIPE_STARTER_PRICE_ID="price_..."
STRIPE_PRO_PRICE_ID="price_..."
STRIPE_AGENCY_PRICE_ID="price_..."
```

### 4. Set up Stripe Webhooks

**For local development:**
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

This will give you a webhook secret. Add it to `.env.local`:
```env
STRIPE_WEBHOOK_SECRET="whsec_..."
```

**For production:**
1. Go to: https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. URL: `https://your-domain.com/api/webhooks/stripe`
4. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
5. Copy the signing secret to your production environment

---

## 5. Analytics Setup (Optional)

### PostHog

1. Sign up at: https://app.posthog.com/
2. Create a project
3. Copy your Project API Key
4. Add to `.env.local`:
```env
NEXT_PUBLIC_POSTHOG_KEY="phc_..."
NEXT_PUBLIC_POSTHOG_HOST="https://app.posthog.com"
```

---

## 6. Support Chat Setup (Optional)

### Crisp

1. Sign up at: https://crisp.chat/
2. Create a website
3. Copy your Website ID
4. Add to `.env.local`:
```env
NEXT_PUBLIC_CRISP_WEBSITE_ID="your-website-id"
```

---

## 7. Email Service Setup (Optional)

### Resend (Recommended)

1. Sign up at: https://resend.com/
2. Verify your domain
3. Get your API key
4. Add to `.env.local`:
```env
EMAIL_API_KEY="re_..."
EMAIL_FROM="noreply@your-domain.com"
```

---

## 8. Run the Application

### Development
```bash
npm run dev
```

Visit: http://localhost:3000

### Production Build
```bash
npm run build
npm start
```

---

## 9. Verify Setup

### Test Checklist

- [ ] App loads at http://localhost:3000
- [ ] Can sign up / sign in
- [ ] Database connection working
- [ ] Stripe checkout works
- [ ] Webhooks are receiving events
- [ ] Analytics tracking events
- [ ] Chat widget appears (if configured)
- [ ] Email sending works (if configured)

---

## 10. Deploy to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-repo-url
git push -u origin main
```

### 2. Deploy to Vercel
1. Go to: https://vercel.com/new
2. Import your repository
3. Add all environment variables from `.env.local`
4. Deploy!

### 3. Update Stripe Webhook
Update your Stripe webhook URL to:
```
https://your-vercel-domain.vercel.app/api/webhooks/stripe
```

### 4. Update Environment Variables
In Vercel dashboard, update:
```env
NEXTAUTH_URL="https://your-vercel-domain.vercel.app"
```

---

## Common Issues

### Prisma Client Not Generated
```bash
npm run db:generate
```

### Database Connection Failed
- Check DATABASE_URL is correct
- Ensure database is accessible
- Check firewall settings

### Stripe Webhooks Not Working
- Verify webhook secret is correct
- Check webhook endpoint is accessible
- Ensure events are selected in Stripe dashboard

### Build Errors
```bash
# Clear cache and reinstall
rm -rf .next node_modules
npm install
npm run build
```

---

## Security Checklist

Before going to production:

- [ ] Change all default secrets
- [ ] Use strong NEXTAUTH_SECRET
- [ ] Use production Stripe keys
- [ ] Enable HTTPS only
- [ ] Set up rate limiting
- [ ] Configure CORS properly
- [ ] Add CSP headers
- [ ] Review database permissions
- [ ] Enable Stripe webhook signature verification
- [ ] Set up error monitoring (Sentry)

---

## Need Help?

- 📖 [Documentation](https://docs.triumphus.app)
- 💬 [Discord Community](https://discord.gg/triumphus)
- ✉️ [Email Support](mailto:support@triumphus.app)
- 🐛 [Report Issues](https://github.com/triumphus/triumphus/issues)

---

**Happy building! 🚀**
