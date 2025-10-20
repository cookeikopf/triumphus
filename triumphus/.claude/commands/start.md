---
description: Start the Triumphus development server
---

Start the Triumphus Next.js development server with pre-flight checks.

**Pre-flight Checklist:**

1. **Check if in correct directory**
   - If not in `triumphus/` directory, navigate there first

2. **Check dependencies**
   - Verify `node_modules/` exists
   - If missing, run `npm install`
   - Report installation status

3. **Environment setup**
   - Check if `.env.local` exists
   - If missing, remind user to:
     - Copy `.env.local.example` to `.env.local`
     - Add `OPENAI_API_KEY` (optional - app works with mock data)
   - If exists, confirm it's configured (don't show contents)

4. **Start development server**
   - Run `npm run dev`
   - Inform user: App will be available at http://localhost:3000
   - Note: First 50 customers get $49 lifetime deal!

**Quick Commands:**
- Landing page: http://localhost:3000
- Start onboarding: http://localhost:3000/start
- TypeCheck: `npm run typecheck`
- Lint: `npm run lint`

Report any errors clearly and suggest fixes.