/**
 * Create Stripe Customer Portal Session
 * POST /api/subscription/portal
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { withRateLimit } from '@/lib/rate-limiting/upstash';
import { StripePaymentTool } from '@/lib/tools/StripePaymentTool';

export async function POST(req: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const { db } = await import('@/lib/db');
    const user = await db.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Apply rate limiting for payment operations (10 req/hour)
    const rateLimitError = await withRateLimit(req, 'payment', user.id);
    if (rateLimitError) return rateLimitError;

    // Create portal session
    // Note: StripePaymentTool uses action-based routing
    const result = await (StripePaymentTool as any).execute('create_portal_session', {
      userId: user.id,
      returnUrl: `${process.env.NEXTAUTH_URL}/dashboard`,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Portal error:', error);
    return NextResponse.json(
      { error: 'Failed to create portal session' },
      { status: 500 }
    );
  }
}
