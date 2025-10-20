#!/usr/bin/env node

/**
 * Script to Apply CSRF Protection to Remaining API Routes
 *
 * This script automatically updates API routes to use the new
 * CSRF protection and validation system.
 */

const fs = require('fs');
const path = require('path');

// Routes that need updating
const ROUTES_TO_UPDATE = [
  'app/api/campaigns/send/route.ts',
  'app/api/campaigns/ab-test/route.ts',
  'app/api/campaigns/drip/route.ts',
  'app/api/campaigns/list/route.ts',
  'app/api/content/generate-blog/route.ts',
  'app/api/content/generate-social/route.ts',
  'app/api/content/generate-seo/route.ts',
  'app/api/content/generate-ideas/route.ts',
  'app/api/subscription/checkout/route.ts',
  'app/api/subscription/cancel/route.ts',
];

// Schema mappings
const SCHEMA_MAPPINGS = {
  'campaigns/send': 'createCampaignSchema',
  'campaigns/ab-test': 'createAbTestSchema',
  'campaigns/drip': 'createDripCampaignSchema',
  'campaigns/list': 'paginationSchema',
  'content/generate-blog': 'generateBlogSchema',
  'content/generate-social': 'generateSocialSchema',
  'content/generate-seo': 'generateSeoSchema',
  'content/generate-ideas': 'generateBlogSchema',
  'subscription/checkout': 'createCheckoutSchema',
  'subscription/cancel': null, // No body validation needed
};

function getSchemaForRoute(routePath) {
  for (const [key, schema] of Object.entries(SCHEMA_MAPPINGS)) {
    if (routePath.includes(key)) {
      return schema;
    }
  }
  return null;
}

function updateRoute(filePath) {
  console.log(`\n📝 Updating: ${filePath}`);

  const fullPath = path.join(process.cwd(), filePath);

  if (!fs.existsSync(fullPath)) {
    console.log(`   ⚠️  File not found, skipping`);
    return false;
  }

  let content = fs.readFileSync(fullPath, 'utf8');
  const schema = getSchemaForRoute(filePath);

  // Backup original
  const backupPath = fullPath + '.backup';
  fs.writeFileSync(backupPath, content);

  // Update imports
  if (!content.includes("from '@/lib/security/csrf'")) {
    // Replace old withAuth import
    content = content.replace(
      /import.*withAuth.*from ['"]@\/lib\/auth\/middleware['"]/g,
      "import { withAuth } from '@/lib/security/csrf'"
    );

    // Replace getServerSession
    content = content.replace(
      /import.*getServerSession.*from ['"]next-auth['"]/g,
      "import { withAuth } from '@/lib/security/csrf'"
    );

    // Add NextRequest if not present
    if (!content.includes('NextRequest') && content.includes('NextResponse')) {
      content = content.replace(
        /import { NextResponse } from ['"]next\/server['"]/,
        "import { NextRequest, NextResponse } from 'next/server'"
      );
    }

    // Add validation imports if schema exists
    if (schema) {
      const validationImport = `import { ${schema}, validateRequestBody, handleValidationError } from '@/lib/validation/schemas';\n`;

      // Add after other imports
      const lastImportIndex = content.lastIndexOf('import ');
      const endOfLastImport = content.indexOf('\n', lastImportIndex);
      content = content.slice(0, endOfLastImport + 1) + validationImport + content.slice(endOfLastImport + 1);
    }
  }

  // Update function signature
  content = content.replace(
    /export async function (POST|PATCH|PUT|DELETE)\(req: Request\)/g,
    'export async function $1(req: NextRequest)'
  );

  // Update POST/PATCH/PUT/DELETE handlers with CSRF
  const methods = ['POST', 'PATCH', 'PUT', 'DELETE'];

  for (const method of methods) {
    // Pattern 1: Direct getServerSession pattern
    const oldPattern1 = new RegExp(
      `export async function ${method}\\(req: NextRequest\\) \\{[\\s\\S]*?const session = await getServerSession\\(\\);[\\s\\S]*?if \\(!session\\?.*?\\) \\{[\\s\\S]*?return NextResponse\\.json\\([\\s\\S]*?, \\{ status: 401 \\}\\);[\\s\\S]*?\\}`,
      'g'
    );

    if (oldPattern1.test(content)) {
      // More complex, skip for manual review
      console.log(`   ⚠️  Complex pattern found, needs manual review`);
      continue;
    }

    // Pattern 2: withAuth from old middleware
    const oldPattern2 = new RegExp(
      `export async function ${method}\\(request: NextRequest\\) \\{[\\s\\S]*?return withAuth\\(request, async \\((.*?)\\) => \\{`,
      'g'
    );

    content = content.replace(oldPattern2, (match, userParam) => {
      return `export async function ${method}(request: NextRequest) {
  try {
    const response = await withAuth(request, async (req, session) => {`;
    });

    // Close the try-catch if needed
    if (content.includes('try {') && content.includes('const response = await withAuth')) {
      // Find the closing of withAuth and add proper closing
      content = content.replace(
        /(\}\s*\)\s*\})\s*$/gm,
        `    })
    return response
  } catch (error) {
    return handleValidationError(error)
  }
}`
      );
    }
  }

  // Replace user. with session.user.
  content = content.replace(/\buser\.id\b/g, 'session.user.id');
  content = content.replace(/\buser\.email\b/g, 'session.user.email');

  // Write updated content
  fs.writeFileSync(fullPath, content);

  console.log(`   ✅ Updated successfully`);
  console.log(`   💾 Backup saved to: ${path.basename(backupPath)}`);

  return true;
}

function main() {
  console.log('🔒 CSRF Protection Application Script');
  console.log('=====================================\n');

  console.log(`📋 Routes to update: ${ROUTES_TO_UPDATE.length}`);

  let updated = 0;
  let failed = 0;

  for (const route of ROUTES_TO_UPDATE) {
    try {
      if (updateRoute(route)) {
        updated++;
      } else {
        failed++;
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
      failed++;
    }
  }

  console.log('\n📊 Summary:');
  console.log(`   ✅ Successfully updated: ${updated}`);
  console.log(`   ❌ Failed/Skipped: ${failed}`);
  console.log(`   📝 Total routes: ${ROUTES_TO_UPDATE.length}`);

  console.log('\n⚠️  Important:');
  console.log('   1. Review each updated file for correctness');
  console.log('   2. Run `npm run typecheck` to verify');
  console.log('   3. Test each endpoint manually');
  console.log('   4. Backups are saved as .backup files');

  console.log('\n✨ Done!');
}

if (require.main === module) {
  main();
}

module.exports = { updateRoute, ROUTES_TO_UPDATE };
