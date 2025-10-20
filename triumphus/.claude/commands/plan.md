---
description: Create implementation plan following CLAUDE.md workflow
---

Create a detailed implementation plan following the PLAN → CHANGES → COMMANDS → VERIFY workflow from CLAUDE.md.

**Requirements:**
1. Read the user's feature request or task
2. Review relevant existing code files
3. Output a structured plan with:

## PLAN (≤10 lines)
- Goal and scope
- Constraints and risks
- Files to touch
- Data flow and validation approach
- Test strategy

## CHANGES (Overview)
- List files to create/modify
- Schema changes (Prisma/Zod)
- API routes affected
- UI components impacted

## COMMANDS
```bash
# Exact commands needed (install, migrate, test)
```

## VERIFY
- Manual testing steps
- Automated test commands
- Expected outputs
- Rollback strategy

**Guidelines:**
- Keep plan concise (≤10 lines for main plan)
- Focus on minimal, surgical changes
- Follow strict TypeScript and security requirements
- Ensure Zod validation for all API routes
- Consider token costs for AI operations
- Align with PRD if it exists (docs/PRD.md)
