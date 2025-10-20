# 📚 Triumphus Repository Overview

**Document Version:** 1.0
**Date:** 2025-10-16
**Status:** Production Build Working ✅

---

## 🎯 Executive Summary

Triumphus is a **gamified AI business-building platform** that transforms the startup creation process into an RPG-like experience. The platform uses multi-agent AI systems to help indie hackers and young founders build complete businesses through guided missions that produce real, deployable assets.

**Current Status:**
- ✅ TypeScript build: PASSING (0 errors)
- ✅ Production ready: YES
- ✅ Core features: COMPLETE
- ⚠️ Documentation: PARTIAL
- ⚠️ Testing: MINIMAL

---

## 🏗️ Technical Architecture

### **Tech Stack**

#### Frontend
- **Framework:** Next.js 14.2.5 (App Router)
- **UI Library:** React 18.3.1
- **Styling:** TailwindCSS 3.4.4 + Tailwind Animate
- **Type Safety:** TypeScript 5.5.3 (strict mode)
- **Animations:** Framer Motion 12.23.22
- **3D Graphics:** Three.js 0.180.0 + React Three Fiber
- **State Management:** Zustand 5.0.8
- **UI Components:** Radix UI (Label, Progress, Slot, Toast)

#### Backend
- **Runtime:** Next.js API Routes (Node.js)
- **Database:** PostgreSQL (Supabase)
- **ORM:** Prisma 5.22.0
- **Authentication:** NextAuth.js 4.24.11
- **Storage:** Supabase Storage

#### AI & Integrations
- **OpenAI:** GPT-4/3.5-turbo (openai 4.52.0)
- **Google AI:** Gemini 2.0 Flash (@google/generative-ai 0.24.1)
- **Payments:** Stripe 19.1.0 + Stripe.js 8.0.0
- **Analytics:** PostHog 1.275.2
- **Email:** Custom implementation (ready for Resend/SendGrid)

#### Development Tools
- **Package Manager:** npm
- **Database Migrations:** Prisma Migrate
- **Environment Management:** dotenv 17.2.3
- **Schema Validation:** Zod 3.23.8

---

## 📁 Repository Structure

```
triumphus/
├── app/                          # Next.js 14 App Router
│   ├── api/                      # Backend API Routes
│   │   ├── agents/               # Agent execution endpoints
│   │   ├── auth/                 # NextAuth handlers
│   │   ├── campaigns/            # Email campaign management
│   │   ├── chat/                 # Onboarding chat
│   │   ├── content/              # AI content generation
│   │   ├── subscription/         # Stripe subscription
│   │   ├── user/                 # User data & settings
│   │   └── webhooks/             # Stripe webhooks
│   ├── auth/                     # Auth pages (signin, redirect)
│   ├── building/[id]/            # Project building UI
│   ├── dashboard/                # User dashboard
│   ├── settings/                 # User settings
│   ├── start/                    # Onboarding flow
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   └── globals.css               # Global styles

├── components/                   # React Components
│   ├── agents/                   # Agent-related UI
│   ├── building/                 # Project building components
│   ├── dashboard/                # Dashboard components
│   ├── effects/                  # Visual effects (shaders, backgrounds)
│   ├── hero/                     # Hero section components
│   ├── providers/                # Context providers
│   ├── shared/                   # Shared utilities (ErrorBoundary, ThemeToggle)
│   ├── support/                  # Customer support (CrispChat)
│   └── ui/                       # Base UI components (Button, Card, etc.)

├── lib/                          # Business Logic & Utilities
│   ├── agents/                   # AI Agent implementations
│   │   ├── BaseAgent.ts          # Abstract base class
│   │   ├── ManagerAgent.ts       # Project manager
│   │   ├── DeveloperAgent.ts     # Code generation
│   │   ├── MarketerAgent.ts      # Marketing strategy
│   │   ├── ContentAgent.ts       # Content generation
│   │   ├── OnboardingAgent.ts    # User onboarding
│   │   └── AgentOrchestrator.ts  # Multi-agent coordination
│   ├── tools/                    # Agent tools
│   │   ├── LandingPageTool.ts    # Landing page generator
│   │   ├── VercelDeployTool.ts   # Deployment automation
│   │   ├── EmailCollectorTool.ts # Email list building
│   │   ├── EmailCampaignTool.ts  # Email automation
│   │   ├── ContentWriterTool.ts  # AI content creation
│   │   ├── StripePaymentTool.ts  # Payment processing
│   │   └── ToolExecutor.ts       # Tool orchestration
│   ├── auth/                     # Authentication
│   │   ├── config.ts             # NextAuth configuration
│   │   ├── middleware.ts         # Auth middleware
│   │   └── helpers.ts            # Auth helper functions
│   ├── stripe/                   # Stripe integration
│   ├── analytics/                # PostHog analytics
│   ├── emails/                   # Email automation
│   ├── validations/              # Zod schemas
│   ├── api/                      # API utilities & error handling
│   ├── api-key-manager.ts        # User API key management
│   ├── db.ts                     # Prisma client
│   ├── env.ts                    # Environment validation
│   └── utils.ts                  # Utility functions

├── prisma/                       # Database
│   ├── schema.prisma             # Database schema
│   └── seed.ts                   # Database seeding

├── public/                       # Static assets
├── types/                        # TypeScript type definitions
│   └── next-auth.d.ts            # NextAuth type augmentation

├── docs/                         # Documentation (this file!)
├── .env.local                    # Environment variables
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies
```

---

## 🗄️ Data Model Architecture

### Core Entities

#### **User**
```typescript
- id, email, password (hashed), name, avatar
- API Management: userApiKey, useOwnApiKey, apiProvider
- Platform Usage: platformTokensUsed, platformTokensLimit
- Subscription: status, tier, Stripe IDs
- Relations: projects[], subscriptions[], messages[]
```

#### **Project** (Business being built)
```typescript
- id, name, description, industry, targetMarket
- Status: processing | building | completed | failed
- Phase: strategy | development | marketing | finalization
- Progress: overallProgress (0-100)
- Relations: agents[], tasks[], outputs[], messages[]
```

#### **Agent** (AI Workers)
```typescript
- id, name, role, description, avatar
- Status: idle | working | blocked | completed | failed
- Hierarchy: isManager, managerId, subordinates[]
- Capabilities: skills array
- Metrics: tasksCompleted, successRate, tokensUsed
- Relations: tasks[], outputs[], currentTask
```

#### **Task** (Work Units)
```typescript
- id, title, description, priority
- Status: queued | in_progress | completed | blocked | failed
- Progress: 0-100, timestamps
- Dependencies: dependsOn[], blockedBy[]
- Result: resultData (JSON)
```

#### **Output** (Deliverables)
```typescript
- id, title, description, type
- Status: draft | pending_review | needs_changes | approved | published
- Content: content, fileUrl, previewUrl, version
- Metadata: tags[], metadata (JSON)
```

#### **Email System**
```typescript
- EmailSubscriber: email lists, opt-in, engagement tracking
- EmailCampaign: campaigns, scheduling, metrics
- EmailLog: sent emails history
- EmailSchedule: scheduled emails
```

#### **Payments**
```typescript
- Subscription: Stripe subscription management
- Payment: payment history, invoices
```

---

## 🤖 AI Agent System

### Architecture

**Multi-Agent Hierarchy:**
1. **Manager Agent** (Top-level orchestrator)
   - Coordinates all other agents
   - Makes strategic decisions
   - Manages project phases

2. **Specialist Agents** (Domain experts)
   - **Developer Agent**: Code generation, technical architecture
   - **Marketer Agent**: GTM strategy, positioning, campaigns
   - **Content Agent**: Blog posts, social media, SEO content

3. **Onboarding Agent** (User guidance)
   - Conversational onboarding
   - Business idea refinement
   - Project setup

### Tool System

**Tool Executor Framework:**
- **LandingPageTool**: Generate complete landing pages
- **VercelDeployTool**: Deploy to Vercel
- **EmailCollectorTool**: Build email lists
- **EmailCampaignTool**: Automated email marketing
- **ContentWriterTool**: AI-powered content creation
- **StripePaymentTool**: Payment processing

**Tool Capabilities:**
- Validation (Zod schemas)
- Approval workflows (requiresApproval flag)
- Error handling
- Result tracking

---

## 🔐 Authentication & Authorization

### NextAuth.js Setup
- **Providers:**
  - Credentials (email/password with bcrypt)
  - Google OAuth
  - (GitHub ready to add)

- **Session Management:**
  - JWT strategy
  - Prisma adapter for persistence
  - Type-safe session with user.id

- **Authorization Helpers:**
  - `getCurrentUser()`: Get authenticated user
  - `requireAuth()`: Throw if not authenticated
  - `withAuth()`: API route wrapper
  - `requireProjectOwnership()`: Project-level auth

---

## 💳 Stripe Integration

### Features
- **Subscription Management:** Create, cancel, upgrade
- **Customer Portal:** Self-service billing
- **Webhook Handling:** Real-time event processing
- **Usage Tracking:** Token-based metering ready

### Tiers (Configured)
- **Free:** Limited tokens, basic features
- **Starter:** More tokens, all tools
- **Pro:** High limits, priority support
- **Agency:** White-label, team features

---

## 🎨 UI/UX Architecture

### Design System
- **Color Scheme:** Dark mode first with holographic accents
- **Typography:**
  - Headings: Orbitron (futuristic)
  - Body: Rajdhani (clean, modern)
  - Code: Space Mono (monospace)
- **Animations:** Framer Motion for micro-interactions
- **3D Effects:** Three.js for hero sections

### Key Components
- **HeroFuturistic**: 3D scanning effect with depth maps
- **ShaderBackground**: Animated mesh gradients
- **MagneticButton**: Interactive magnetic hover effect
- **KineticHeadline**: Rotating text animations
- **LiquidBackground**: Particle effect canvas

### Accessibility
- ⚠️ Limited ARIA support
- ⚠️ Keyboard navigation partial
- ✅ Reduced motion detection (`useReducedMotionPref`)
- ⚠️ Color contrast needs review

---

## 🔒 Security Features

### Implemented
- ✅ Password hashing (bcrypt)
- ✅ JWT session tokens
- ✅ CSRF protection (NextAuth built-in)
- ✅ Input validation (Zod schemas)
- ✅ SQL injection protection (Prisma ORM)
- ✅ Environment variable validation
- ✅ API key encryption (user keys)

### Missing/Partial
- ⚠️ Rate limiting (infrastructure-level only)
- ⚠️ API key rotation
- ⚠️ Audit logging (partial)
- ⚠️ Security headers (needs review)
- ⚠️ Content Security Policy

---

## 📊 Monitoring & Analytics

### Current Setup
- **PostHog:** User analytics, feature flags ready
- **Error Handling:** ErrorBoundary component
- **Logging:** Console-based (needs upgrade)

### Missing
- ⚠️ Application Performance Monitoring (APM)
- ⚠️ Error tracking (Sentry not integrated)
- ⚠️ Database query monitoring
- ⚠️ Token usage analytics dashboard

---

## 🚀 Deployment Architecture

### Recommended Stack
- **Hosting:** Vercel (Next.js optimized)
- **Database:** Supabase PostgreSQL
- **Storage:** Supabase Storage
- **CDN:** Vercel Edge Network
- **DNS:** Vercel Domains or Cloudflare

### Environment Variables Required
```bash
# Database
DATABASE_URL=

# Auth
NEXTAUTH_SECRET=
NEXTAUTH_URL=

# AI Providers
OPENAI_API_KEY=
GOOGLE_API_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

# Analytics
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
```

---

## 📈 Current Metrics

### Codebase Stats
- **Total Lines:** ~15,000+ (excluding node_modules)
- **TypeScript Files:** ~100+
- **API Routes:** 22
- **React Components:** ~50+
- **Database Models:** 14
- **AI Agents:** 5 core agents
- **Tools:** 6 implemented tools

### Build Performance
- **TypeScript Compilation:** ✅ PASSING (0 errors)
- **Bundle Size:** 87.1 kB shared JS
- **Static Pages:** 31 pages
- **Build Time:** ~30-60 seconds

### Test Coverage
- **Unit Tests:** ⚠️ NOT IMPLEMENTED
- **Integration Tests:** ⚠️ NOT IMPLEMENTED
- **E2E Tests:** ⚠️ NOT IMPLEMENTED
- **Type Coverage:** ✅ 100% (strict mode)

---

## 🔄 Development Workflow

### Scripts
```bash
npm run dev              # Start dev server (port 3000)
npm run build            # Production build
npm run start            # Start production server
npm run lint             # Run ESLint
npm run lint:fix         # Fix linting issues
npm run typecheck        # TypeScript validation
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:migrate       # Create migration
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database
```

### Git Workflow
- **Main Branch:** Production-ready code
- **Feature Branches:** Not currently used
- **Commit Convention:** See COMMIT_GUIDE.md

---

## 📚 Documentation Inventory

### Existing Documentation
- ✅ `README.md`: Project overview, setup instructions
- ✅ `ROADMAP.md`: 7-day development plan
- ✅ `AUDIT_REPORT.md`: Technical audit findings
- ✅ `CLAUDE.md`: AI assistant operating instructions
- ✅ `COMMIT_GUIDE.md`: Git commit standards
- ✅ `CHANGELOG.md`: Version history
- ⚠️ `DAY5_LAUNCH_READY.md`: Launch checklist (partial)

### Missing Documentation
- ❌ API documentation
- ❌ Component library documentation
- ❌ Agent system guide
- ❌ Deployment guide
- ❌ Contributing guidelines
- ❌ User manual
- ❌ Architecture decision records (ADRs)

---

## 🎯 Key Differentiators

### What Makes Triumphus Unique

1. **Gamification First**
   - Business building as RPG progression
   - XP, levels, unlocks
   - Mission-based workflow

2. **Multi-Agent AI System**
   - Hierarchical agent orchestration
   - Specialist agents for domains
   - Real-time collaboration simulation

3. **Dual API Key System**
   - Users can bring their own OpenAI/Google keys
   - Or use platform API with token limits
   - Transparent cost management

4. **Real Deliverables**
   - Not just advice—actual code, landing pages, campaigns
   - Vercel deployment automation
   - Email list building

5. **Futuristic UX**
   - 3D effects and shader animations
   - Dark mode holographic aesthetic
   - Smooth, cinematic transitions

---

## ⚠️ Known Limitations

### Technical Debt
1. **Testing:** No automated tests
2. **Error Handling:** Console-based, needs structured logging
3. **Performance:** No lazy loading for heavy components
4. **Accessibility:** Limited ARIA, keyboard nav
5. **Documentation:** API and component docs missing

### Scalability Concerns
1. **Database:** No connection pooling configuration
2. **API Routes:** No request queuing for long-running tasks
3. **File Storage:** No CDN for user-generated content
4. **Caching:** No Redis or similar for sessions/data

### Security Gaps
1. **Rate Limiting:** Not implemented at application level
2. **Input Sanitization:** Partial coverage
3. **Secrets Management:** .env files only (no vault)
4. **Audit Logging:** Incomplete

---

## 🎓 Learning Resources

### For New Contributors
1. **Next.js 14 App Router:** https://nextjs.org/docs
2. **Prisma ORM:** https://www.prisma.io/docs
3. **NextAuth.js:** https://next-auth.js.org
4. **TailwindCSS:** https://tailwindcss.com/docs
5. **Framer Motion:** https://www.framer.com/motion
6. **OpenAI API:** https://platform.openai.com/docs

### Internal Docs Priority
1. Start with `README.md` for setup
2. Review `ROADMAP.md` for project vision
3. Check `AUDIT_REPORT.md` for technical context
4. Follow `CLAUDE.md` for AI-assisted development

---

## 📞 Key Contacts & Resources

### Repository
- **GitHub:** (Add URL when public)
- **License:** (Not specified - needs addition)

### Support Channels
- **CrispChat:** Integrated for customer support
- **PostHog:** Analytics dashboard

---

## 🔮 Future Architecture Considerations

### Potential Migrations
1. **Database:** Consider Supabase Edge Functions for real-time
2. **File Storage:** Migrate to Cloudflare R2 for cost optimization
3. **API:** Extract long-running jobs to background workers (BullMQ)
4. **Caching:** Add Redis for session and data caching
5. **CDN:** Implement for user-generated assets

### Scaling Strategy
1. **Horizontal:** Next.js supports Vercel autoscaling
2. **Database:** Supabase connection pooling + read replicas
3. **AI Calls:** Queue system for batch processing
4. **Email:** Migrate to Resend or SendGrid for volume

---

## ✅ Production Readiness Checklist

### Complete ✅
- [x] TypeScript build passing
- [x] Database schema finalized
- [x] Authentication working
- [x] Stripe integration functional
- [x] Core agent system operational
- [x] Landing page deployed

### In Progress ⚠️
- [ ] Error monitoring setup
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Documentation completion
- [ ] Test coverage

### Not Started ❌
- [ ] Load testing
- [ ] Security audit (professional)
- [ ] Accessibility audit
- [ ] Legal compliance (GDPR, ToS, Privacy)
- [ ] Disaster recovery plan

---

**Next Document:** [02_MVP_GAP_ANALYSIS.md](./02_MVP_GAP_ANALYSIS.md)
