# 🚀 Functionality Improvements

**Document Version:** 1.0
**Date:** 2025-10-16
**Scope:** Feature enhancements and new capabilities

---

## 🎯 Executive Summary

Triumphus has a **solid MVP feature set** but can be enhanced with strategic improvements that increase user engagement, reduce churn, and enable scaling. This document outlines **post-MVP features** prioritized by impact and effort.

### Feature Categories

| Category | Description | Priority | Effort |
|----------|-------------|----------|--------|
| **Collaboration** | Team workspaces, sharing | HIGH | 24h |
| **Templates** | Pre-built project templates | HIGH | 16h |
| **Version Control** | Output versioning, rollback | MEDIUM | 20h |
| **Integrations** | GitHub, Figma, Notion | HIGH | 32h |
| **Advanced AI** | GPT-4 Turbo, custom agents | MEDIUM | 24h |
| **Analytics Dashboard** | User insights, metrics | MEDIUM | 20h |
| **White-Label** | Agency branding | LOW | 40h |
| **API & Webhooks** | Developer platform | HIGH | 28h |

---

## 🔥 HIGH PRIORITY Features

### 1. Project Templates 📋

**Problem:** Users don't know where to start. Blank canvas is intimidating.

**Solution:** Pre-configured project templates for common business types.

#### Templates to Build:
```typescript
// lib/templates/index.ts
export const projectTemplates = [
  {
    id: 'saas-mvp',
    name: 'SaaS MVP',
    description: 'Launch a SaaS product in 48 hours',
    industry: 'Software',
    presets: {
      budget: '$5,000',
      timeline: '2 weeks',
      tools: ['Landing Page', 'Email Collector', 'Stripe'],
      agents: ['Manager', 'Developer', 'Marketer'],
    },
    defaultPrompts: {
      description: 'A subscription-based web app that solves [problem] for [audience]',
      targetMarket: 'B2B SaaS companies with 10-50 employees',
      goals: 'Launch MVP, get first 100 signups, validate product-market fit',
    },
  },
  {
    id: 'ecommerce-store',
    name: 'E-Commerce Store',
    description: 'Shopify alternative with AI-generated products',
    industry: 'E-Commerce',
    presets: {...},
  },
  {
    id: 'info-product',
    name: 'Info Product Launch',
    description: 'Sell courses, ebooks, or templates',
    industry: 'Education',
    presets: {...},
  },
  {
    id: 'local-business',
    name: 'Local Business Website',
    description: 'Professional site for restaurants, salons, contractors',
    industry: 'Services',
    presets: {...},
  },
];
```

#### UI Implementation:
```tsx
// app/start/templates/page.tsx
export default function TemplatesPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projectTemplates.map((template) => (
        <Card key={template.id} className="relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition" />
          <CardHeader>
            <Badge>{template.industry}</Badge>
            <CardTitle>{template.name}</CardTitle>
            <CardDescription>{template.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p><strong>Budget:</strong> {template.presets.budget}</p>
              <p><strong>Timeline:</strong> {template.presets.timeline}</p>
              <div className="flex gap-2 mt-4">
                {template.presets.tools.map((tool) => (
                  <Badge key={tool} variant="secondary">{tool}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href={`/start?template=${template.id}`}>
                Use Template
              </Link>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
```

**Impact:** 🔥🔥🔥 (Reduces onboarding friction by 50%)
**Effort:** 16 hours
**Priority:** HIGH

---

### 2. Team Collaboration 👥

**Problem:** Solo founders only. No way to invite team members.

**Solution:** Workspace model with role-based access.

#### Data Model:
```prisma
// prisma/schema.prisma
model Workspace {
  id        String   @id @default(uuid())
  name      String
  slug      String   @unique
  ownerId   String
  owner     User     @relation("WorkspaceOwner", fields: [ownerId], references: [id])

  members   WorkspaceMember[]
  projects  Project[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("workspaces")
}

model WorkspaceMember {
  id          String   @id @default(uuid())
  workspaceId String
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  role        String   @default("member") // owner, admin, member, viewer

  invitedAt   DateTime @default(now())
  joinedAt    DateTime?

  @@unique([workspaceId, userId])
  @@map("workspace_members")
}

// Update Project to belong to Workspace
model Project {
  workspaceId String?
  workspace   Workspace? @relation(fields: [workspaceId], references: [id])
  // ...
}
```

#### Role Permissions:
```typescript
// lib/workspace/permissions.ts
export const WorkspacePermissions = {
  owner: ['*'], // All permissions
  admin: [
    'project.create',
    'project.update',
    'project.delete',
    'member.invite',
    'member.remove',
  ],
  member: [
    'project.create',
    'project.update',
    'project.view',
  ],
  viewer: [
    'project.view',
  ],
};

export function canPerformAction(role: string, action: string): boolean {
  const permissions = WorkspacePermissions[role] || [];
  return permissions.includes('*') || permissions.includes(action);
}
```

#### API Routes:
```typescript
// app/api/workspaces/[id]/members/route.ts
export async function POST(request: Request) {
  const user = await requireAuth();
  const { workspaceId } = params;
  const { email, role } = await request.json();

  // Check if user is owner/admin
  const member = await db.workspaceMember.findFirst({
    where: { workspaceId, userId: user.id },
  });

  if (!canPerformAction(member.role, 'member.invite')) {
    throw new AuthorizationError('Not authorized to invite members');
  }

  // Send invitation email
  await sendInvitationEmail(email, workspace, user);

  return Response.json({ success: true });
}
```

**Impact:** 🔥🔥🔥 (Enables B2B sales, higher LTV)
**Effort:** 24 hours
**Priority:** HIGH

---

### 3. GitHub Integration 🐙

**Problem:** Generated code stays in Triumphus. No version control.

**Solution:** Auto-push to GitHub repositories.

#### Implementation:
```typescript
// lib/integrations/github.ts
import { Octokit } from '@octokit/rest';

export async function createGitHubRepo(project: Project, accessToken: string) {
  const octokit = new Octokit({ auth: accessToken });

  // Create repository
  const { data: repo } = await octokit.repos.createForAuthenticatedUser({
    name: project.name.toLowerCase().replace(/ /g, '-'),
    description: project.description,
    private: false,
    auto_init: true,
  });

  // Push initial code
  await pushCodeToRepo(octokit, repo.owner.login, repo.name, project.outputs);

  // Save repo URL to project
  await db.project.update({
    where: { id: project.id },
    data: {
      metadata: {
        github: {
          repoUrl: repo.html_url,
          repoName: repo.full_name,
        },
      },
    },
  });

  return repo;
}

export async function pushCodeToRepo(
  octokit: Octokit,
  owner: string,
  repo: string,
  outputs: Output[]
) {
  for (const output of outputs.filter(o => o.type === 'code')) {
    const path = output.metadata.filePath || `${output.title}.tsx`;

    await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message: `Add ${output.title}`,
      content: Buffer.from(output.content).toString('base64'),
    });
  }
}
```

#### OAuth Flow:
```typescript
// app/api/auth/github/callback/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  // Exchange code for access token
  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });

  const { access_token } = await tokenResponse.json();

  // Store token for user
  await db.user.update({
    where: { id: user.id },
    data: { githubAccessToken: encrypt(access_token) },
  });

  return redirect('/dashboard?connected=github');
}
```

**Impact:** 🔥🔥🔥 (Essential for developers)
**Effort:** 20 hours
**Priority:** HIGH

---

### 4. API & Webhooks 🔌

**Problem:** No programmatic access. Can't integrate with other tools.

**Solution:** REST API + webhook events for automation.

#### API Design:
```typescript
// app/api/v1/projects/route.ts
/**
 * @openapi
 * /api/v1/projects:
 *   get:
 *     summary: List projects
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Success
 */
export async function GET(request: Request) {
  const apiKey = request.headers.get('Authorization')?.replace('Bearer ', '');
  const user = await authenticateApiKey(apiKey);

  const projects = await db.project.findMany({
    where: { userId: user.id },
  });

  return Response.json({ data: projects });
}
```

#### Webhook System:
```typescript
// lib/webhooks/dispatcher.ts
export async function dispatchWebhook(
  event: string,
  payload: any,
  workspaceId: string
) {
  const webhooks = await db.webhook.findMany({
    where: {
      workspaceId,
      events: { has: event },
      enabled: true,
    },
  });

  await Promise.all(
    webhooks.map((webhook) =>
      fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Triumphus-Event': event,
          'X-Triumphus-Signature': generateSignature(payload, webhook.secret),
        },
        body: JSON.stringify(payload),
      })
    )
  );
}

// Usage
await dispatchWebhook('project.completed', {
  projectId: project.id,
  name: project.name,
  completedAt: new Date(),
}, project.workspaceId);
```

#### Events:
- `project.created`
- `project.updated`
- `project.completed`
- `agent.task_started`
- `agent.task_completed`
- `output.generated`
- `subscription.created`
- `subscription.canceled`

**Impact:** 🔥🔥 (Enables integrations, appeals to developers)
**Effort:** 28 hours
**Priority:** HIGH

---

## 🟡 MEDIUM PRIORITY Features

### 5. Output Versioning & Rollback 🕰️

**Problem:** No way to see previous versions of generated content.

**Solution:** Git-like versioning for all outputs.

#### Data Model:
```prisma
model OutputVersion {
  id        String   @id @default(uuid())
  outputId  String
  output    Output   @relation(fields: [outputId], references: [id], onDelete: Cascade)

  version   Int
  content   String   @db.Text
  metadata  Json?

  createdBy String
  createdAt DateTime @default(now())

  @@unique([outputId, version])
  @@index([outputId, createdAt(sort: Desc)])
  @@map("output_versions")
}
```

**Effort:** 20 hours
**Priority:** MEDIUM

---

### 6. Advanced AI Models 🤖

**Problem:** Limited to GPT-3.5 and Gemini Flash (basic models).

**Solution:** Support for GPT-4 Turbo, Claude, custom fine-tuned models.

#### Implementation:
```typescript
// lib/agents/model-selector.ts
export function selectModel(task: Task, userTier: string) {
  if (userTier === 'pro' || userTier === 'agency') {
    return 'gpt-4-turbo'; // Best quality
  } else if (task.priority === 'critical') {
    return 'gpt-4o-mini'; // Good balance
  } else {
    return 'gpt-3.5-turbo'; // Free tier
  }
}
```

**Effort:** 24 hours
**Priority:** MEDIUM

---

### 7. User Analytics Dashboard 📊

**Problem:** Users don't see their progress, token usage, or ROI.

**Solution:** Personal analytics dashboard.

#### Metrics to Show:
- Projects created
- Agents hours saved (vs. human time)
- Tokens used / remaining
- Outputs generated
- Estimated cost savings
- Success rate by project type

**Effort:** 20 hours
**Priority:** MEDIUM

---

## 🟢 LOW PRIORITY (Post-Launch)

### 8. White-Label for Agencies 🏢

**Problem:** Agencies want to resell under their brand.

**Solution:** Custom branding, domain, logo.

**Effort:** 40 hours
**Priority:** LOW (High revenue potential, but complex)

---

### 9. Mobile App 📱

**Problem:** No mobile-first experience.

**Solution:** React Native app or PWA.

**Effort:** 120+ hours
**Priority:** LOW (Desktop-first MVP sufficient)

---

### 10. Marketplace for Templates & Tools 🛒

**Problem:** Users want custom agents and tools.

**Solution:** Community marketplace for templates, agents, integrations.

**Effort:** 60+ hours
**Priority:** LOW (Future growth driver)

---

## 📋 Feature Implementation Priority

```
MONTH 1 (Post-Launch):
[HIGH] Project Templates (16h)
[HIGH] Team Collaboration (24h)
Total: 40 hours (1 week)

MONTH 2:
[HIGH] GitHub Integration (20h)
[MEDIUM] Output Versioning (20h)
Total: 40 hours (1 week)

MONTH 3:
[HIGH] API & Webhooks (28h)
[MEDIUM] Advanced AI Models (24h)
Total: 52 hours (1.5 weeks)

MONTH 4+:
[MEDIUM] Analytics Dashboard (20h)
[LOW] White-Label (40h)
[LOW] Marketplace (60h)
```

---

## ✅ Success Metrics

### Feature Adoption (90 days post-launch)
- [ ] 60% of users use at least one template
- [ ] 20% of paid users invite team members
- [ ] 30% of users connect GitHub
- [ ] 10% of users use API/webhooks
- [ ] 40% of users roll back/version outputs

---

**Next Document:** [06_RISK_STRATEGY.md](./06_RISK_STRATEGY.md)
