/**
 * Cancel Subscription
 * POST /api/subscription/cancel (with CSRF protection)
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/security/csrf';
import { withRateLimit } from '@/lib/rate-limiting/upstash';
import { handleValidationError } from '@/lib/validation/schemas';
import { z } from 'zod';
import { StripePaymentTool } from '@/lib/tools/StripePaymentTool';

const CancelSchema = z.object({
  immediately: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const response = await withAuth(req, async (request, session) => {
      // Apply rate limiting for payment operations (10 req/hour)
      const rateLimitError = await withRateLimit(request, 'payment', session.user.id);
      if (rateLimitError) return rateLimitError;

      // Get user from database
      const { db } = await import('@/lib/db');
      const user = await db.user.findUnique({
        where: { email: session.user.email! },
      });

      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      // Parse and validate request body
      const body = await request.json();
      const { immediately } = CancelSchema.parse(body);

      // Cancel subscription
      // Note: StripePaymentTool uses action-based routing
      const result = await (StripePaymentTool as any).execute('cancel_subscription', {
        userId: user.id,
        immediately,
      });

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: result.data });
    });
    return response;
  } catch (error) {
    console.error('Cancel error:', error);
    return handleValidationError(error);
  }
}
