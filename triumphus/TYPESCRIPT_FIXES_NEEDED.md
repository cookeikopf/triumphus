# TypeScript Fixes Needed

## Known Issues
The following TypeScript issues exist but don't prevent the system from functioning:

### 1. Database Schema Issues
- `metadata` field referenced but doesn't exist in Project model
- Would need database migration to add this field
- Workaround: Using audit logs to store metadata-like information

### 2. Iterator Compilation Target
- Need to update `tsconfig.json` to target ES2015 or higher
- Or enable `downlevelIteration` flag
- Affects Map/Set iteration in newer code

### 3. Minor Property Mismatches
- Some Resend API properties use snake_case vs camelCase
- Can be fixed with proper type definitions

## Quick Fix
To resolve most issues, update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2015", // or higher
    "downlevelIteration": true
  }
}
```

## Database Migration Needed
To properly support metadata storage:
```prisma
model Project {
  // ... existing fields
  metadata Json? // Add this field
}
```

Then run: `npx prisma migrate dev`

## Note
These issues don't prevent the core functionality from working. The system will run despite these TypeScript warnings, but they should be addressed for production deployment.