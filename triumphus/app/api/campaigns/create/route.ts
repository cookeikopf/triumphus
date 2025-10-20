/**
 * Create Email Campaign
 * POST /api/campaigns/create (with CSRF protection)
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/security/csrf';
import { EmailCampaignTool } from '@/lib/tools/EmailCampaignTool';
import { createCampaignSchema, validateRequestBody, handleValidationError } from '@/lib/validation/schemas';

export async function POST(req: NextRequest) {
  try {
    const response = await withAuth(req, async (request, session) => {
      const body = await request.json();
      const validated = createCampaignSchema.parse(body);

      // EmailCampaignTool has custom execute signature (action, params) not matching Tool interface
      const result = await (EmailCampaignTool.execute as any)('create_campaign', validated);

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: result.data });
    });
    return response;
  } catch (error) {
    console.error('Campaign creation error:', error);
    return handleValidationError(error);
  }
}
