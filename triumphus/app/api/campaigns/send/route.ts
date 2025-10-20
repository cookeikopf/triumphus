/**
 * Send Email Campaign
 * POST /api/campaigns/send (with CSRF protection)
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/security/csrf';
import { withRateLimit } from '@/lib/rate-limiting/upstash';
import { EmailCampaignTool } from '@/lib/tools/EmailCampaignTool';
import { sendCampaignSchema, handleValidationError } from '@/lib/validation/schemas';

export async function POST(req: NextRequest) {
  try {
    const response = await withAuth(req, async (request, session) => {
      // Apply rate limiting for email sending (20 req/hour)
      const rateLimitError = await withRateLimit(request, 'email', session.user.id);
      if (rateLimitError) return rateLimitError;

      const body = await request.json();
      const validated = sendCampaignSchema.parse(body);

      // EmailCampaignTool has custom execute signature (action, params) not matching Tool interface
      const result = await (EmailCampaignTool.execute as any)('send_campaign', validated);

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: result.data });
    });
    return response;
  } catch (error) {
    console.error('Send campaign error:', error);
    return handleValidationError(error);
  }
}
