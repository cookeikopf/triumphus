/**
 * Create Stripe Checkout Session
 * POST /api/subscription/checkout (with CSRF protection)
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/security/csrf';
import { withRateLimit } from '@/lib/rate-limiting/upstash';
import { handleValidationError } from '@/lib/validation/schemas';
import { z } from 'zod';
import { StripePaymentTool } from '@/lib/tools/StripePaymentTool';

const CheckoutSchema = z.object({
  tier: z.enum(['starter', 'pro', 'agency']),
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
      const { tier } = CheckoutSchema.parse(body);

      // Create checkout session
      // Note: StripePaymentTool uses action-based routing
      const result = await (StripePaymentTool as any).execute('create_checkout_session', {
        userId: user.id,
        tier,
        successUrl: `${process.env.NEXTAUTH_URL}/dashboard?success=true`,
        cancelUrl: `${process.env.NEXTAUTH_URL}/dashboard?canceled=true`,
      });

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: result.data });
    });
    return response;
  } catch (error) {
    console.error('Checkout error:', error);
    return handleValidationError(error);
  }
}
