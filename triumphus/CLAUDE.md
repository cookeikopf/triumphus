## 0) Prime Directives (read first)

- **Always use Plan Mode** and follow the loop: **PLAN → CHANGES (diffs) → COMMANDS → VERIFY**.
- **Output only unified diffs** for code edits (no full-file dumps). Use fenced code blocks with `diff`.
- **Minimize context**: summarize files >300 lines; never paste large files unless asked.
- **Ask at most one clarifying question** *only* if a critical assumption is missing.
- Prefer small, verifiable steps. Keep temperature low for code changes.

---

## 1) Project Snapshot (Triumphus)

**What we’re building:** *Triumphus* — a gamified business-building web app (RPG-like missions produce real assets: code, GTM docs, legal checklists). Target: indie hackers & young founders.

**Core stack**
- **Frontend:** Next.js 14+ (App Router), React 18, TypeScript (strict), TailwindCSS (design tokens), Framer Motion, GSAP/ScrollTrigger, Sandpack.
- **Backend:** Next.js API Routes (Node/TS), PostgreSQL, Prisma, SSE (Server-Sent Events), Zod for validation.
- **Auth:** NextAuth.js v4 (email/pass + Google/GitHub), CSRF protection.
- **AI:** OpenAI API (GPT-4 / 3.5), per-agent prompts, token usage tracking & cost caps.
- **Storage:** S3 or Cloudflare R2 (presigned downloads).
- **Rate limiting:** Upstash Redis (user & company budgets).
- **Monitoring:** Sentry, PostHog.
- **Testing:** Vitest (unit), Playwright (E2E + a11y), CI on PR.
- **i18n:** next-intl (en, de).

**Repo conventions**
- Strict TypeScript; ESLint/Prettier on save.
- Diff-first contributions; patch sized changes.
- Security first (CSRF, Zod input schemas, least privilege).

---

## 2) Runbook & Commands

```bash
# Install & typecheck
npm install
npm run typecheck     # "tsc --noEmit"

# Development
npm run dev

# Lint & format
npm run lint
npm run lint:fix

# Build & start
npm run build
npm start

# Tests
npm run test          # Vitest unit tests
npm run e2e           # Playwright E2E
Environment: copy .env.example → .env.local. Populate at minimum:

DATABASE_URL

NEXTAUTH_SECRET, NEXTAUTH_URL

OPENAI_API_KEY (optional for mock-first dev; real agents need it)

S3/R2 credentials, Redis URL, Sentry/PostHog as available

3) Product Requirements Doc (PRD)
Canonical PRD: docs/PRD.md

If missing, first task is: draft PRD from the spec in this repo (see “Triumphus – MVP Specification”) and current code.
Deliverables:

Problem, users, JTBD

Success metrics (activation → mission completion → first revenue)

Scopes: MVP/Should/Won’t

User stories & acceptance criteria

Risks, guardrails, a11y/perf/Sec non-functional reqs

Release plan & metrics dashboard

Store links to any diagrams as /docs/diagrams/*.

4) Claude Code Operating Rules
4.1 Working mode & style
Default temperature: 0.2–0.4 for code; 0.6–0.7 for copy/UX text.

Decomposition: propose a short plan (≤10 lines). Then produce diffs only.

Context discipline: Open/inspect only the minimal set of files. Summarize long files; don’t inline them.

Schema-first: add/modify Zod & Prisma schemas before handlers.

Validation & errors: all API routes must validate inputs with Zod and return typed errors.

4.2 Output formats (STRICT)
Edits: unified diff blocks:

diff
Code kopieren
--- a/src/path/file.ts
+++ b/src/path/file.ts
@@
- old
+ new
New files: also via diff with --- /dev/null → +++ b/...

Commands to run: fenced bash with minimal steps.

Verification notes: bullet list of checks & how to roll back.

4.3 Large files & binaries
Do not paste binaries, lockfiles, or minified bundles.

For files >300 lines, show excerpt + summary; then provide a minimal patch touching only relevant hunks.

4.4 One clarifying question policy
Ask only once if a critical requirement is genuinely ambiguous. Otherwise proceed with best-practice defaults.

5) Security, Privacy, Reliability
CSRF: all mutating routes must check x-csrf-token using our helper.

Zod: validate every request body/query. Return 400 with details on failure.

AuthZ: verify org/company membership for all company-scoped ops.

Secrets: never echo secrets or full env; refer to variable names only.

Logs: no PII in logs. Use Sentry for errors with redaction.

SSE: ensure user has access to company before subscribing.

6) Cost Control & Token Hygiene
Prefer concise prompts, structured outputs, and deterministic settings.

For codegen, plan → generate → review; avoid multi-kilobyte outputs.

Use diff patches and summaries to keep responses small.

When estimating AI tasks, reference the token estimation utilities (see /src/lib/agents/token-estimation.ts) and respect company budgets.

Global guardrails (append to every big task):

“Return only diffs & short notes.”

“If patch >200 lines, split into sequential PR-sized chunks.”

7) Engineering Standards (Quick)
TypeScript: strict; no any unless justified; narrow types with Zod inference.

Next.js 14 (App Router): server actions for write ops where appropriate; edge only if safe for deps.

Prisma: use select to limit columns; add indexes for hot queries; keep migrations atomic.

Accessibility: keyboard nav, visible focus, ARIA where needed; Playwright a11y checks should pass.

Performance: avoid heavy client bundles; measure LCP/CLS; dynamic import large chunks.

Events: emit SSE events for task lifecycle & token usage.

8) Typical Tasks & Templates
8.1 Implement a feature
PLAN

Scope, files to touch, data flow, validation, tests.
CHANGES (diffs)

Only touched files, minimal hunks.
COMMANDS

Install/migrate/test.
VERIFY

Steps, expected UI/API outputs.

Prompt scaffold:

Implement feature: <name>. Acceptance criteria: <bullets>. Touch only necessary files. Add Zod validation + tests. Output diffs only.

8.2 Debugging
Repro summary; 2) suspected root cause; 3) minimal fix diff; 4) test to prevent regressions; 5) verification steps.

8.3 Refactor
No behavior change. Improve readability/perf. Keep patches small and covered by tests.

8.4 Database change
Update Prisma schema + migration; update queries & Zod types; add seeds if needed; call out backfill/rollback.

9) Mission/Agent System (Essentials for context)
Agents: manager, coder, marketer, legal, finance; status: idle/working/blocked.

Tasks: queued → running → needs_review → completed/changes_requested/failed.

Gamification: XP thresholds (see /src/lib/gamification/xp.ts); feature unlocks in /lib/gamification/unlocks.ts.

Token tracking: /lib/agents/token-tracking.ts; aggregate budgets at company level.

Events: see /lib/events/*: agent_task_*, token_usage_updated, xp_awarded, level_up, etc.

When adding new tasks:

Update seed missions if needed.

Respect unlock gating (enforceFeatureUnlock).

10) Testing & CI
Unit (Vitest): business logic, XP, unlocks, token estimates.

E2E (Playwright): onboarding, mission flows, a11y, keyboard nav.

CI: lint → unit → e2e → build; upload reports on failure.

Minimum test acceptance for new code:

At least one unit test per nontrivial module or utility.

E2E updated if user flows change.

11) Step-by-Step Workflow (what to output each task)
PLAN (≤10 lines)

Goal, constraints, files to touch, risks.

CHANGES (diffs only)

Unified diffs for each file changed/added.

COMMANDS

bash
Code kopieren
# exact, minimal commands to run locally
VERIFY

How to test manually & automated (URLs, curl, npm scripts).

Rollback notes (if applicable).

Never inline large files or unrelated changes. Keep patches surgical.

12) Quick Policies (copyable, enforce every time)
Always return patches as unified diffs; never reprint entire files.

Summarize any file > 300 lines; don’t inline unless asked.

Prefer architectural notes (≤10 lines) before code.

Ask one clarifying question if any critical assumption is missing.

13) PRD Awareness Hook
When the PRD exists at docs/PRD.md:

Read it first; align acceptance criteria & non-functional requirements.

If conflicts arise between code and PRD, propose a short resolution plan in PLAN before patching.

If PRD is missing/obsolete, create/update it first with a focused patch (new/updated docs/PRD.md) before coding features that depend on it.