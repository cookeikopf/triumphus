import { NextResponse } from 'next/server';
import type { ErrorLog } from '@/lib/error-logging';

export async function POST(request: Request) {
  try {
    const errorLog: ErrorLog = await request.json();

    // Log to server console
    console.error('[Client Error]', {
      message: errorLog.message,
      digest: errorLog.digest,
      url: errorLog.url,
      context: errorLog.context,
      timestamp: errorLog.timestamp,
    });

    // TODO: Store in database or send to monitoring service
    // Example: Store critical errors in database
    // if (errorLog.context?.page === 'building' || errorLog.digest) {
    //   await prisma.errorLog.create({
    //     data: {
    //       message: errorLog.message,
    //       digest: errorLog.digest,
    //       stack: errorLog.stack,
    //       context: errorLog.context as any,
    //       environment: errorLog.environment,
    //       url: errorLog.url,
    //       userAgent: errorLog.userAgent,
    //     },
    //   });
    // }

    return NextResponse.json({ success: true });
  } catch (error) {
    // Don't let error logging errors crash the app
    console.error('Failed to log client error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to log error' },
      { status: 500 }
    );
  }
}
