/**
 * List Email Campaigns
 * GET /api/campaigns/list (with auth protection)
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/security/csrf';
import { EmailCampaignTool } from '@/lib/tools/EmailCampaignTool';
import { uuidSchema } from '@/lib/validation/schemas';

export async function GET(req: NextRequest) {
  try {
    const response = await withAuth(req, async (request, session) => {
      const { searchParams } = new URL(request.url);
      const projectId = searchParams.get('projectId');

      if (!projectId) {
        return NextResponse.json({ error: 'Project ID required' }, { status: 400 });
      }

      // Validate projectId
      try {
        uuidSchema.parse(projectId);
      } catch {
        return NextResponse.json({ error: 'Invalid project ID format' }, { status: 400 });
      }

      // Note: EmailCampaignTool uses action-based routing, not standard Tool interface
      const result = await (EmailCampaignTool as any).execute('list_campaigns', { projectId });

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: result.data });
    });
    return response;
  } catch (error) {
    console.error('List campaigns error:', error);
    return NextResponse.json(
      { error: 'Failed to list campaigns' },
      { status: 500 }
    );
  }
}
