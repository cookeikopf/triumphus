/**
 * Generate Social Media Post
 * POST /api/content/generate-social (with CSRF protection)
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/security/csrf';
import { withRateLimit } from '@/lib/rate-limiting/upstash';
import { ContentWriterTool } from '@/lib/tools/ContentWriterTool';
import { generateSocialSchema, handleValidationError } from '@/lib/validation/schemas';

export async function POST(req: NextRequest) {
  try {
    const response = await withAuth(req, async (request, session) => {
      // Apply rate limiting for AI generation (10 req/min)
      const rateLimitError = await withRateLimit(request, 'aiGeneration', session.user.id);
      if (rateLimitError) return rateLimitError;

      const body = await request.json();
      const validated = generateSocialSchema.parse(body);

      // ContentWriterTool has custom execute signature (action, params) not matching Tool interface
      const result = await (ContentWriterTool.execute as any)('generate_social', validated);

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: result.data });
    });
    return response;
  } catch (error) {
    console.error('Social post generation error:', error);
    return handleValidationError(error);
  }
}
