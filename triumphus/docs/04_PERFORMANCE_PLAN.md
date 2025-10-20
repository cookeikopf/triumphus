# ⚡ Performance Optimization Plan

**Document Version:** 1.0
**Date:** 2025-10-16
**Scope:** Speed, efficiency, and scalability improvements

---

## 🎯 Executive Summary

Triumphus currently delivers **acceptable performance** for an MVP but has significant optimization opportunities. The main issues are **large bundle sizes** (Three.js, Framer Motion), **unoptimized database queries**, and **lack of caching strategy**.

### Current Performance: **65/100**

**Measured Metrics (Estimated):**
- **Lighthouse Score:** ~70-75 (needs measurement)
- **First Contentful Paint (FCP):** ~1.8s
- **Largest Contentful Paint (LCP):** ~3.2s ⚠️ (target: <2.5s)
- **Cumulative Layout Shift (CLS):** ~0.15 ⚠️ (target: <0.1)
- **Time to Interactive (TTI):** ~4.5s ⚠️ (target: <3.8s)
- **Bundle Size:** ~600kB JS (First Load)

---

## 📊 Performance Audit Categories

| Category | Current | Target | Impact | Effort |
|----------|---------|--------|--------|--------|
| **Bundle Size** | 600kB | <350kB | HIGH | 8h |
| **Database Queries** | N+1 risks | Optimized | HIGH | 6h |
| **Caching** | None | Redis + CDN | HIGH | 12h |
| **Image Optimization** | Partial | Full | MEDIUM | 4h |
| **Code Splitting** | Minimal | Aggressive | HIGH | 6h |
| **API Response Time** | Slow | <200ms | HIGH | 8h |
| **Core Web Vitals** | Poor | Good | HIGH | 10h |

**Total Estimated Effort:** ~54 hours

---

## 📦 1. Bundle Size Optimization

### Current Issues

#### Dependency Analysis
```bash
# Current bundle (estimated):
Three.js: ~600kB
Framer Motion: ~60kB
Prisma Client: ~50kB (server-only, ok)
React Three Fiber: ~40kB
Radix UI: ~30kB
Total First Load JS: ~600-700kB ⚠️
```

#### Problems:
- ❌ Three.js loaded on landing page (not everyone sees 3D)
- ❌ Framer Motion on every page (overkill for some)
- ❌ No tree-shaking for unused Radix components
- ❌ PostHog loaded synchronously (blocks render)

### Recommendations

#### **1.1 Dynamic Imports for Heavy Libraries**

```typescript
// app/page.tsx - Landing page
// BEFORE: Import directly
import { HeroFuturistic } from '@/components/ui/HeroFuturistic';

// AFTER: Dynamic import
import dynamic from 'next/dynamic';

const HeroFuturistic = dynamic(
  () => import('@/components/ui/HeroFuturistic'),
  {
    ssr: false, // Three.js doesn't need SSR
    loading: () => (
      <div className="h-screen flex items-center justify-center">
        <Skeleton className="w-full h-full" />
      </div>
    ),
  }
);
```

**Savings:** ~600kB (Three.js + R3F)

#### **1.2 Lazy Load Animations**

```typescript
// lib/animations.ts
// Use React.lazy for Framer Motion components only when needed
import { lazy } from 'react';

export const Motion = {
  div: lazy(() => import('framer-motion').then(mod => ({ default: mod.motion.div }))),
  button: lazy(() => import('framer-motion').then(mod => ({ default: mod.motion.button }))),
};

// Or conditionally load
const shouldAnimate = !prefersReducedMotion();
const MotionDiv = shouldAnimate
  ? (await import('framer-motion')).motion.div
  : 'div';
```

**Savings:** ~60kB on pages without animations

#### **1.3 Tree-shake Radix UI**

```typescript
// BEFORE: Import entire package
import * as RadixToast from '@radix-ui/react-toast';

// AFTER: Import only what you need
import { Root, Provider, Viewport } from '@radix-ui/react-toast';
```

**Savings:** ~10-15kB

#### **1.4 Optimize Analytics**

```typescript
// lib/analytics/posthog.ts
// BEFORE: Synchronous load
import posthog from 'posthog-js';

// AFTER: Async load
export async function initPostHog() {
  if (typeof window === 'undefined') return;

  const posthog = await import('posthog-js');
  posthog.default.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    loaded: (ph) => {
      if (process.env.NODE_ENV === 'development') ph.debug();
    },
  });
}

// Call after page interactive
if (typeof window !== 'undefined') {
  window.addEventListener('load', initPostHog);
}
```

**Savings:** Non-blocking load

#### **1.5 Bundle Analyzer**

```bash
# Add to package.json
npm install @next/bundle-analyzer

# next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(nextConfig);

# Run analysis
ANALYZE=true npm run build
```

#### **Bundle Optimization Checklist**
- [ ] Dynamic import Three.js components
- [ ] Lazy load Framer Motion
- [ ] Tree-shake Radix UI imports
- [ ] Async analytics loading
- [ ] Install bundle analyzer
- [ ] Audit and remove unused dependencies
- [ ] Consider lighter alternatives (e.g., motion-one vs. Framer Motion)

**Estimated Effort:** 8 hours
**Expected Improvement:** 40% smaller bundle (~360kB)

---

## 🗄️ 2. Database Query Optimization

### Current Issues

#### N+1 Query Problems
```typescript
// app/api/user/projects/route.ts
// PROBLEM: N+1 queries
const projects = await db.project.findMany({
  where: { userId },
});

// For each project, fetch agents (N queries!)
for (const project of projects) {
  project.agents = await db.agent.findMany({
    where: { projectId: project.id },
  });
}
```

#### Missing Indexes
```prisma
// schema.prisma - Missing common query indexes
model Task {
  projectId String
  status String
  // ❌ No index on commonly queried fields
}
```

### Recommendations

#### **2.1 Fix N+1 with Prisma Include**

```typescript
// AFTER: Single query with includes
const projects = await db.project.findMany({
  where: { userId },
  include: {
    agents: {
      select: {
        id: true,
        name: true,
        role: true,
        status: true,
        // Only select needed fields
      },
    },
    tasks: {
      where: { status: { in: ['queued', 'in_progress'] } },
      orderBy: { createdAt: 'desc' },
      take: 10, // Limit to recent tasks
    },
    _count: {
      select: { outputs: true, messages: true },
    },
  },
});
```

#### **2.2 Add Database Indexes**

```prisma
// prisma/schema.prisma
model Project {
  userId String
  status String

  @@index([userId, status])
  @@index([userId, createdAt(sort: Desc)])
}

model Agent {
  projectId String
  status String

  @@index([projectId, status])
  @@index([managerId])
}

model Task {
  projectId String
  agentId String
  status String
  priority String

  @@index([projectId, status])
  @@index([agentId, status])
  @@index([status, priority])
}

model Output {
  projectId String
  status String

  @@index([projectId, status])
  @@index([createdAt(sort: Desc)])
}

model EmailSubscriber {
  projectId String
  status String

  @@index([projectId, status])
  @@index([email, projectId], map: "unique_email_project") // already unique
}
```

#### **2.3 Connection Pooling**

```typescript
// lib/db.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL + '?connection_limit=10&pool_timeout=10',
    },
  },
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
```

#### **2.4 Query Pagination**

```typescript
// app/api/user/projects/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    db.project.findMany({
      where: { userId },
      take: limit,
      skip,
      orderBy: { createdAt: 'desc' },
    }),
    db.project.count({ where: { userId } }),
  ]);

  return Response.json({
    projects,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
}
```

#### **Database Optimization Checklist**
- [ ] Audit all API routes for N+1 queries
- [ ] Add indexes to frequently queried fields
- [ ] Implement pagination for list endpoints
- [ ] Add connection pooling configuration
- [ ] Select only required fields (avoid `select: *`)
- [ ] Use Prisma `_count` for aggregations
- [ ] Monitor slow queries in production

**Estimated Effort:** 6 hours
**Expected Improvement:** 50-70% faster database queries

---

## 🚀 3. Caching Strategy

### Current State: ❌ NO CACHING

### Recommendations

#### **3.1 Redis for Session & Data Cache**

```bash
# Install Upstash Redis (serverless Redis)
npm install @upstash/redis

# .env.local
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

```typescript
// lib/cache.ts
import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function cacheGet<T>(key: string): Promise<T | null> {
  return await redis.get<T>(key);
}

export async function cacheSet<T>(key: string, value: T, expiresIn: number = 3600) {
  await redis.set(key, value, { ex: expiresIn });
}

export async function cacheDelete(key: string) {
  await redis.del(key);
}
```

#### **3.2 Cache User Projects**

```typescript
// app/api/user/projects/route.ts
export async function GET(request: Request) {
  const user = await requireAuth();
  const cacheKey = `user:${user.id}:projects`;

  // Try cache first
  let projects = await cacheGet<Project[]>(cacheKey);

  if (!projects) {
    // Cache miss - fetch from database
    projects = await db.project.findMany({
      where: { userId: user.id },
      include: { agents: true, _count: { select: { outputs: true } } },
    });

    // Cache for 5 minutes
    await cacheSet(cacheKey, projects, 300);
  }

  return Response.json(projects);
}

// Invalidate cache on project creation/update
export async function POST(request: Request) {
  const user = await requireAuth();
  const project = await db.project.create({
    data: { ...body, userId: user.id },
  });

  // Invalidate user's project cache
  await cacheDelete(`user:${user.id}:projects`);

  return Response.json(project);
}
```

#### **3.3 Next.js Route Cache**

```typescript
// app/api/user/settings/route.ts
export const revalidate = 60; // Cache for 60 seconds

export async function GET() {
  // Next.js will cache this response
  const settings = await db.user.findUnique({...});
  return Response.json(settings);
}
```

#### **3.4 CDN Caching for Static Assets**

```typescript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png|gif|webp|avif)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};
```

#### **3.5 Cache Invalidation Strategy**

```typescript
// lib/cache-keys.ts
export const CacheKeys = {
  userProjects: (userId: string) => `user:${userId}:projects`,
  projectAgents: (projectId: string) => `project:${projectId}:agents`,
  userSettings: (userId: string) => `user:${userId}:settings`,
};

// lib/cache-invalidator.ts
export async function invalidateUserCache(userId: string) {
  await Promise.all([
    cacheDelete(CacheKeys.userProjects(userId)),
    cacheDelete(CacheKeys.userSettings(userId)),
  ]);
}
```

#### **Caching Checklist**
- [ ] Setup Upstash Redis
- [ ] Cache user projects (5 min TTL)
- [ ] Cache user settings (10 min TTL)
- [ ] Cache agent data (3 min TTL)
- [ ] Implement cache invalidation
- [ ] Add CDN headers for static assets
- [ ] Use Next.js `revalidate` for API routes
- [ ] Monitor cache hit rate

**Estimated Effort:** 12 hours
**Expected Improvement:** 70-80% faster repeat requests

---

## 🖼️ 4. Image Optimization

### Current Issues
- Using `<img>` tags instead of Next/Image
- No responsive images
- No lazy loading for below-fold images
- No modern formats (WebP, AVIF)

### Recommendations

#### **4.1 Next/Image Component**

```tsx
// BEFORE
<img src="/hero-image.png" alt="Hero" />

// AFTER
import Image from 'next/image';

<Image
  src="/hero-image.png"
  alt="Hero"
  width={1920}
  height={1080}
  priority // For above-fold images
  placeholder="blur"
  blurDataURL="data:image/svg+xml;base64,..." // Low-quality placeholder
/>
```

#### **4.2 Automatic WebP/AVIF**

```javascript
// next.config.js
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    domains: ['supabase.co'], // For external images
  },
};
```

#### **4.3 Lazy Loading**

```tsx
// For images below the fold
<Image
  src="/feature-image.png"
  alt="Feature"
  width={800}
  height={600}
  loading="lazy" // Browser native lazy loading
/>
```

#### **Image Optimization Checklist**
- [ ] Replace all `<img>` with `<Image>`
- [ ] Add width/height to prevent layout shift
- [ ] Use `priority` for above-fold images
- [ ] Lazy load below-fold images
- [ ] Generate blur placeholders
- [ ] Optimize SVGs with SVGO
- [ ] Serve from CDN

**Estimated Effort:** 4 hours
**Expected Improvement:** 30-40% faster image loading

---

## ✂️ 5. Code Splitting & Lazy Loading

### Current Issues
- All route components loaded upfront
- Heavy components not code-split
- No route-based splitting

### Recommendations

#### **5.1 Route-Based Splitting** (Automatic with App Router)

Next.js 14 App Router automatically splits routes. Verify it's working:

```bash
npm run build
# Check output for individual route chunks
```

#### **5.2 Component-Level Splitting**

```typescript
// app/dashboard/page.tsx
import dynamic from 'next/dynamic';

// Heavy charts library - only load when needed
const AnalyticsChart = dynamic(
  () => import('@/components/dashboard/AnalyticsChart'),
  {
    loading: () => <Skeleton className="h-64 w-full" />,
    ssr: false, // Skip SSR if chart doesn't need it
  }
);

// Admin panel - only for admin users
const AdminPanel = dynamic(
  () => import('@/components/dashboard/AdminPanel'),
  { ssr: false }
);

export default function Dashboard({ user }: Props) {
  return (
    <div>
      {/* Regular components load normally */}
      <DashboardHeader />

      {/* Heavy component lazy-loaded */}
      <AnalyticsChart />

      {/* Conditionally loaded */}
      {user.isAdmin && <AdminPanel />}
    </div>
  );
}
```

#### **5.3 Modal/Dialog Splitting**

```typescript
// Modals are often not visible on page load
const CreateProjectModal = dynamic(
  () => import('@/components/modals/CreateProjectModal'),
  { ssr: false }
);

export function ProjectsPage() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <Button onClick={() => setShowModal(true)}>Create Project</Button>
      {showModal && <CreateProjectModal />}
    </>
  );
}
```

#### **Code Splitting Checklist**
- [ ] Identify heavy components (Three.js, charts, editors)
- [ ] Dynamic import for modals/dialogs
- [ ] Lazy load admin-only components
- [ ] Split by user role (free vs. paid features)
- [ ] Verify chunks in build output
- [ ] Test loading states

**Estimated Effort:** 6 hours
**Expected Improvement:** 25-35% smaller initial bundle

---

## ⚡ 6. API Response Time Optimization

### Current Issues
- No request timeouts
- Long-running AI calls block responses
- No response compression

### Recommendations

#### **6.1 Response Compression**

```typescript
// middleware.ts (if using custom server)
import { NextResponse } from 'next/server';

export function middleware(request: Request) {
  const response = NextResponse.next();

  // Enable compression for API responses
  if (request.url.includes('/api/')) {
    response.headers.set('Content-Encoding', 'gzip');
  }

  return response;
}
```

Or use Vercel's automatic compression (enabled by default).

#### **6.2 Streaming for Long Operations**

```typescript
// app/api/agents/execute/route.ts
import { ReadableStream } from 'stream/web';

export async function POST(request: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Send initial response
      controller.enqueue(encoder.encode(JSON.stringify({ status: 'started' }) + '\n'));

      // Execute agent task
      for await (const progress of executeAgentTask(body)) {
        controller.enqueue(encoder.encode(JSON.stringify(progress) + '\n'));
      }

      controller.enqueue(encoder.encode(JSON.stringify({ status: 'completed' }) + '\n'));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
```

#### **6.3 Request Timeouts**

```typescript
// lib/api/with-timeout.ts
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 30000
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), timeoutMs)
    ),
  ]);
}

// Usage
const result = await withTimeout(
  openai.chat.completions.create({...}),
  10000 // 10 second timeout
);
```

#### **API Performance Checklist**
- [ ] Enable response compression (Vercel default)
- [ ] Add request timeouts (30s default)
- [ ] Stream long-running operations
- [ ] Implement request queuing for heavy tasks
- [ ] Add rate limiting (Upstash Rate Limit)
- [ ] Monitor API response times (Sentry)

**Estimated Effort:** 8 hours

---

## 🎯 7. Core Web Vitals Optimization

### Target Metrics (Google's Thresholds)

| Metric | Target | Current (Est.) | Status |
|--------|--------|----------------|--------|
| **LCP** (Largest Contentful Paint) | <2.5s | ~3.2s | ❌ |
| **FID** (First Input Delay) | <100ms | ~80ms | ✅ |
| **CLS** (Cumulative Layout Shift) | <0.1 | ~0.15 | ❌ |
| **FCP** (First Contentful Paint) | <1.8s | ~1.8s | ✅ |
| **INP** (Interaction to Next Paint) | <200ms | ~150ms | ✅ |

### Recommendations

#### **7.1 Fix LCP (Largest Contentful Paint)**

**Causes:**
- Large hero images
- Render-blocking CSS
- Slow server response

**Solutions:**
```tsx
// Preload critical assets
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <link
          rel="preload"
          href="/fonts/orbitron.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="preload" href="/hero-image.webp" as="image" />
      </head>
      <body>{children}</body>
    </html>
  );
}

// Use priority loading for LCP image
<Image
  src="/hero-image.webp"
  priority
  fetchPriority="high"
  alt="Hero"
/>
```

#### **7.2 Fix CLS (Cumulative Layout Shift)**

**Causes:**
- Images without dimensions
- Fonts loading late (FOUT)
- Ads/embeds without reserved space

**Solutions:**
```tsx
// Always specify image dimensions
<Image width={800} height={600} src="..." />

// Reserve space for dynamic content
<div className="min-h-[400px]">
  {isLoading ? <Skeleton /> : <Content />}
</div>

// Use font-display: optional to prevent FOUT
// tailwind.config.ts
fontFamily: {
  sans: ['var(--font-rajdhani)', ...defaultTheme.fontFamily.sans],
},
```

```css
/* globals.css */
@font-face {
  font-family: 'Orbitron';
  src: url('/fonts/orbitron.woff2') format('woff2');
  font-display: swap; /* or optional */
}
```

#### **7.3 Monitor Web Vitals**

```typescript
// app/layout.tsx
import { useReportWebVitals } from 'next/web-vitals';

export function WebVitalsReporter() {
  useReportWebVitals((metric) => {
    // Send to analytics
    posthog.capture('web_vital', {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
    });
  });

  return null;
}
```

#### **Core Web Vitals Checklist**
- [ ] Preload critical fonts
- [ ] Add priority to LCP image
- [ ] Specify all image dimensions
- [ ] Reserve space for dynamic content
- [ ] Use font-display: swap
- [ ] Minimize render-blocking resources
- [ ] Enable Vercel Speed Insights
- [ ] Monitor with Lighthouse CI

**Estimated Effort:** 10 hours

---

## 📋 Performance Implementation Roadmap

### Phase 1: Quick Wins (Week 1) - 18 hours
**Focus:** Bundle & Database**

- [ ] Dynamic import Three.js (2h)
- [ ] Lazy load Framer Motion (2h)
- [ ] Fix N+1 queries (4h)
- [ ] Add database indexes (2h)
- [ ] Implement Next/Image (4h)
- [ ] Bundle analyzer audit (2h)
- [ ] Measure baseline with Lighthouse (2h)

### Phase 2: Infrastructure (Week 2) - 20 hours
**Focus:** Caching & CDN**

- [ ] Setup Upstash Redis (2h)
- [ ] Implement cache layer (4h)
- [ ] Cache invalidation strategy (2h)
- [ ] CDN configuration (2h)
- [ ] Connection pooling (2h)
- [ ] API timeouts (2h)
- [ ] Response compression (1h)
- [ ] Load testing (5h)

### Phase 3: Fine-Tuning (Week 3) - 16 hours
**Focus:** Core Web Vitals**

- [ ] Fix LCP (4h)
- [ ] Fix CLS (4h)
- [ ] Code splitting optimization (4h)
- [ ] Web Vitals monitoring (2h)
- [ ] Re-measure and iterate (2h)

---

## ✅ Performance Success Criteria

### Lighthouse Scores (Target)
- [ ] Performance: >90
- [ ] Accessibility: >90
- [ ] Best Practices: >95
- [ ] SEO: >95

### Core Web Vitals (75th Percentile)
- [ ] LCP: <2.5s
- [ ] FID/INP: <100ms
- [ ] CLS: <0.1

### Business Metrics
- [ ] Bundle size reduced by 40%
- [ ] API response time <200ms avg
- [ ] Cache hit rate >70%
- [ ] Database query time <50ms avg

---

**Next Document:** [05_FUNCTIONALITY_IMPROVEMENTS.md](./05_FUNCTIONALITY_IMPROVEMENTS.md)
