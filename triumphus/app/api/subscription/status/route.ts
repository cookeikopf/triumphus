/**
 * Get Subscription Status
 * GET /api/subscription/status
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { StripePaymentTool } from '@/lib/tools/StripePaymentTool';

export async function GET(req: Request) {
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

    // Get subscription status
    // Note: StripePaymentTool uses action-based routing
    const result = await (StripePaymentTool as any).execute('get_subscription_status', {
      userId: user.id,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Status error:', error);
    return NextResponse.json(
      { error: 'Failed to get subscription status' },
      { status: 500 }
    );
  }
}
