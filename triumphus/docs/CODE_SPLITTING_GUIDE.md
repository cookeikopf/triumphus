# Code Splitting & Performance Optimization Guide

This guide explains how to optimize bundle size and improve performance through code splitting and dynamic imports.

## Overview

Code splitting is critical for:
- **Faster initial page loads** - Users don't wait for code they won't use
- **Better Core Web Vitals** - Improved LCP, FID, CLS scores
- **Lower bandwidth usage** - Especially important for mobile users
- **Improved caching** - Unchanged chunks remain cached

---

## Dynamic Imports in Next.js

Next.js provides the `next/dynamic` utility for client-side code splitting.

### Basic Usage

```tsx
import dynamic from 'next/dynamic';

// Dynamic import with loading state
const HeavyComponent = dynamic(() => import('@/components/HeavyComponent'), {
  loading: () => <div>Loading...</div>,
  ssr: false, // Disable server-side rendering if component uses browser APIs
});

export default function Page() {
  return <HeavyComponent />;
}
```

---

## When to Use Dynamic Imports

### ✅ Always Dynamic Import These

1. **3D/WebGL Components**
   - Three.js, React Three Fiber
   - 3D visualizations
   - Canvas-based animations

2. **Large Chart Libraries**
   - Chart.js, Recharts, D3
   - Complex data visualizations

3. **Rich Text Editors**
   - Monaco Editor, Quill, TinyMCE
   - Code editors, WYSIWYG editors

4. **Markdown Renderers**
   - react-markdown with plugins
   - Syntax highlighting libraries

5. **Below-the-Fold Content**
   - Modals, dropdowns that aren't immediately visible
   - Tabs content not shown by default

6. **Route-Specific Components**
   - Components only used on specific pages
   - Admin panels, settings pages

### ❌ Don't Dynamic Import These

1. **Critical UI Components**
   - Navigation, headers, footers
   - Components needed for First Contentful Paint

2. **Small Components**
   - Buttons, badges, cards (<5KB)
   - Utility components

3. **Components Always Visible**
   - Hero sections on landing pages
   - Main content area

---

## Current Heavy Components

### ShaderAnimation (Three.js)

**Location**: `components/ui/shader-lines.tsx`

**Current Status**: ✅ Optimized (loads Three.js from CDN)

**Usage**: Used on landing page as background effect

**Already Optimized**: The component dynamically loads Three.js, but the component wrapper itself could be dynamic:

```tsx
// app/page.tsx
import dynamic from 'next/dynamic';

const ShaderAnimation = dynamic(
  () => import('@/components/ui/shader-lines').then(mod => ({ default: mod.ShaderAnimation })),
  {
    ssr: false,
    loading: () => <div className="fixed inset-0 -z-10 bg-secondary/5" />,
  }
);

export default function Landing() {
  return (
    <main>
      <div className="fixed inset-0 -z-10 opacity-20 dark:opacity-30">
        <ShaderAnimation />
      </div>
      {/* Rest of page... */}
    </main>
  );
}
```

### Framer Motion

**Current Usage**: Used extensively for animations

**Optimization Strategy**: Framer Motion is relatively lightweight (~60KB gzipped) and used across many pages.

**Recommendation**: Keep static imports for now. If bundle size becomes an issue, consider:
1. Using CSS animations for simple cases
2. Creating a lightweight animation wrapper
3. Tree-shaking unused features

```tsx
// Good: Import only what you need
import { motion } from 'framer-motion';

// Better: If you only need basic animations
import { m } from 'framer-motion';  // Smaller, optimized version
```

---

## Implementation Examples

### Example 1: Modal Component

```tsx
// components/modals/HeavyModal.tsx
'use client';

export function HeavyModal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div className="modal">
      {/* Heavy modal content with complex interactions */}
      {children}
    </div>
  );
}

// app/page.tsx
import { useState } from 'react';
import dynamic from 'next/dynamic';

const HeavyModal = dynamic(() => import('@/components/modals/HeavyModal'), {
  ssr: false,
});

export default function Page() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      {isOpen && <HeavyModal isOpen={isOpen} onClose={() => setIsOpen(false)} />}
    </div>
  );
}
```

### Example 2: Code Editor

```tsx
// components/editor/CodeEditor.tsx
'use client';

import { Editor } from '@monaco-editor/react';

export function CodeEditor({ code, onChange }) {
  return (
    <Editor
      height="500px"
      defaultLanguage="javascript"
      value={code}
      onChange={onChange}
      theme="vs-dark"
    />
  );
}

// app/building/[id]/page.tsx
import dynamic from 'next/dynamic';

const CodeEditor = dynamic(() => import('@/components/editor/CodeEditor'), {
  loading: () => (
    <div className="h-[500px] bg-secondary/20 animate-pulse rounded-lg" />
  ),
  ssr: false,
});

export default function BuildingPage() {
  return (
    <div>
      <h1>Code Editor</h1>
      <CodeEditor code="console.log('Hello');" onChange={handleChange} />
    </div>
  );
}
```

### Example 3: Chart Component

```tsx
// components/charts/AnalyticsChart.tsx
'use client';

import { LineChart, Line, XAxis, YAxis } from 'recharts';

export function AnalyticsChart({ data }) {
  return (
    <LineChart width={600} height={300} data={data}>
      <Line type="monotone" dataKey="value" stroke="#8884d8" />
      <XAxis dataKey="name" />
      <YAxis />
    </LineChart>
  );
}

// app/dashboard/page.tsx
import dynamic from 'next/dynamic';

const AnalyticsChart = dynamic(
  () => import('@/components/charts/AnalyticsChart'),
  {
    loading: () => <div className="w-[600px] h-[300px] bg-secondary/20 animate-pulse rounded-lg" />,
    ssr: false,
  }
);
```

---

## Route-Based Code Splitting

Next.js automatically code-splits by route. Leverage this:

### Good Route Structure

```
app/
├── page.tsx                    # Landing page (minimal)
├── dashboard/
│   └── page.tsx                # Dashboard (heavy, but isolated)
├── building/
│   └── [id]/page.tsx           # Building page (heavy editor, isolated)
└── settings/
    └── page.tsx                # Settings (isolated)
```

Each route gets its own bundle. Heavy features on one page don't affect others.

---

## Component-Level Optimization

### Pattern 1: Lazy Loading on Interaction

```tsx
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const HeavyFeature = dynamic(() => import('./HeavyFeature'));

export function FeatureWrapper() {
  const [isActivated, setIsActivated] = useState(false);

  return (
    <div>
      {!isActivated && (
        <button onClick={() => setIsActivated(true)}>
          Load Advanced Features
        </button>
      )}
      {isActivated && <HeavyFeature />}
    </div>
  );
}
```

### Pattern 2: Viewport-Based Loading

```tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';

const HeavySection = dynamic(() => import('./HeavySection'));

export function ViewportLoader() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const triggerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
        }
      },
      { rootMargin: '100px' } // Load 100px before visible
    );

    if (triggerRef.current) {
      observer.observe(triggerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div>
      <div ref={triggerRef} />
      {shouldLoad && <HeavySection />}
    </div>
  );
}
```

---

## Bundle Analysis

### Analyze Your Bundle

```bash
npm run build

# Check bundle sizes in output:
# Route (app)              Size     First Load JS
# ┌ ○ /                    5.2 kB         125 kB
# ├ ○ /dashboard          12.3 kB         132 kB
# └ ○ /building/[id]      45.6 kB         165 kB
```

### Detailed Analysis with webpack-bundle-analyzer

```bash
# Install
npm install --save-dev @next/bundle-analyzer

# next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // your next config
});

# Run analysis
ANALYZE=true npm run build
```

---

## Performance Targets

### Bundle Size Goals

- **Landing page**: < 150 KB First Load JS
- **Dashboard**: < 200 KB First Load JS
- **Heavy features (editor, charts)**: < 300 KB First Load JS

### Core Web Vitals

- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1

---

## Best Practices Checklist

- [ ] Dynamic import all Three.js/WebGL components
- [ ] Dynamic import chart libraries
- [ ] Dynamic import code editors
- [ ] Use `loading` prop for smooth UX
- [ ] Set `ssr: false` for browser-only components
- [ ] Analyze bundle after major changes
- [ ] Monitor Core Web Vitals in production
- [ ] Use `next/image` for all images
- [ ] Minimize use of large icon libraries
- [ ] Tree-shake unused exports

---

## Common Pitfalls

### ❌ Don't Do This

```tsx
// Importing entire library
import * as Icons from 'lucide-react';

// Not using dynamic import for heavy component
import { ThreeJSViewer } from './heavy-component';
```

### ✅ Do This

```tsx
// Import only what you need
import { Icon1, Icon2 } from 'lucide-react';

// Use dynamic import
const ThreeJSViewer = dynamic(() => import('./heavy-component'), {
  ssr: false,
});
```

---

## Monitoring in Production

### Lighthouse CI

```bash
npm install -g @lhci/cli

# Run Lighthouse
lhci autorun --collect.url=http://localhost:3000
```

### Real User Monitoring

Use Vercel Analytics or integrate with:
- Google PageSpeed Insights API
- Web Vitals library
- Sentry Performance Monitoring

---

## Migration Checklist

For existing components that need optimization:

1. **Identify heavy components** (> 20KB)
2. **Check if they're always visible** (if yes, keep static)
3. **Create dynamic wrapper** with loading state
4. **Test loading behavior** in slow 3G
5. **Verify bundle size improvement** with `npm run build`
6. **Monitor Core Web Vitals** after deployment

---

## Conclusion

Code splitting is essential for production applications. Start with the biggest wins:
1. Three.js/WebGL components
2. Code editors
3. Chart libraries
4. Below-the-fold modals and features

Always measure before and after to quantify improvements!
