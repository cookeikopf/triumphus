'use client';

import { useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { AlertCircle, RefreshCw, Home, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to error reporting service (e.g., Sentry)
    console.error('Building page error:', error);

    // In production, send to error tracking service
    if (process.env.NODE_ENV === 'production' && error.digest) {
      // TODO: Send to error tracking service (Sentry, LogRocket, etc.)
      // Example: Sentry.captureException(error, { tags: { digest: error.digest } });
    }
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-background to-secondary/20">
      <Card className="max-w-2xl w-full p-8 glass-strong">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 rounded-full bg-destructive/10 glow-subtle">
            <AlertCircle className="w-8 h-8 text-destructive" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Project Loading Error</h2>
            <p className="text-sm text-muted-foreground">
              {error.digest && `Error ID: ${error.digest}`}
            </p>
          </div>
        </div>

        <p className="text-muted-foreground mb-4">
          We encountered an error while loading your business building dashboard.
        </p>

        {/* Possible causes */}
        <div className="mb-6 p-4 rounded-lg bg-muted/50 border border-border">
          <p className="text-sm font-semibold mb-2">This could be due to:</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Temporary network connectivity issues</li>
            <li>• Project data temporarily unavailable</li>
            <li>• Invalid project ID or permissions</li>
            <li>• Server maintenance</li>
          </ul>
        </div>

        {/* Development error details */}
        {process.env.NODE_ENV === 'development' && (
          <details className="mb-6 p-4 bg-muted rounded-lg border border-border">
            <summary className="cursor-pointer font-mono text-sm font-semibold mb-2 hover:text-primary">
              Error Details (Development Only)
            </summary>
            <div className="mt-2 space-y-2">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">Message:</p>
                <pre className="text-xs overflow-auto p-2 bg-background rounded border">
                  {error.message}
                </pre>
              </div>
              {error.stack && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1">Stack Trace:</p>
                  <pre className="text-xs overflow-auto p-2 bg-background rounded border max-h-40">
                    {error.stack}
                  </pre>
                </div>
              )}
            </div>
          </details>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 mb-4">
          <Button
            onClick={reset}
            className="flex-1 min-w-[140px]"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          <Link href="/" className="flex-1 min-w-[140px]">
            <Button
              variant="outline"
              className="w-full"
            >
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </Link>
        </div>

        {/* Support information */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-start gap-3">
            <LifeBuoy className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-semibold mb-1">Need Help?</p>
              <p className="text-sm text-muted-foreground">
                If this error persists, contact our support team at{' '}
                <a
                  href="mailto:support@triumphus.app"
                  className="text-primary hover:underline font-medium"
                >
                  support@triumphus.app
                </a>
                {error.digest && ` and include Error ID: ${error.digest}`}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
