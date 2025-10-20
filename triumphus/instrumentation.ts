/**
 * Next.js Instrumentation
 * Runs once when the server starts and once in the browser
 */

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Server-side instrumentation
    const { initSentry } = await import('./lib/monitoring/sentry');
    initSentry(true);
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    // Edge runtime instrumentation
    const { initSentry } = await import('./lib/monitoring/sentry');
    initSentry(true);
  }
}

export const onRequestError = async (
  err: Error & { digest?: string },
  request: {
    path: string;
    method: string;
    headers: Headers;
  }
) => {
  // Log server-side errors
  console.error('[Server Error]', {
    path: request.path,
    method: request.method,
    error: err.message,
    digest: err.digest,
  });

  // Send to Sentry
  if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    const { captureException } = await import('./lib/monitoring/sentry');
    captureException(err, {
      request: {
        path: request.path,
        method: request.method,
      },
    });
  }
};
