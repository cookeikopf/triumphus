'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to error reporting service (e.g., Sentry)
    console.error('Root error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-background to-secondary/20">
      <Card className="max-w-2xl w-full p-8 glass-strong">
        <div className="flex flex-col items-center text-center">
          {/* Error Icon */}
          <div className="mb-6 p-4 rounded-full bg-destructive/10">
            <AlertTriangle className="w-12 h-12 text-destructive" />
          </div>

          {/* Error Message */}
          <h1 className="text-3xl font-bold mb-2">Something Went Wrong</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            We apologize for the inconvenience. An unexpected error occurred while loading this page.
          </p>

          {/* Error Details (Development only) */}
          {process.env.NODE_ENV === 'development' && (
            <details className="mb-6 w-full text-left">
              <summary className="cursor-pointer font-mono text-sm text-muted-foreground hover:text-foreground mb-2">
                Error Details (Development)
              </summary>
              <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/20">
                <p className="font-mono text-xs text-destructive break-all">
                  {error.message}
                </p>
                {error.digest && (
                  <p className="font-mono text-xs text-muted-foreground mt-2">
                    Digest: {error.digest}
                  </p>
                )}
              </div>
            </details>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={reset}
              className="gap-2"
              size="lg"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </Button>
            <Button
              onClick={() => window.location.href = '/'}
              variant="outline"
              className="gap-2"
              size="lg"
            >
              <Home className="w-4 h-4" />
              Go Home
            </Button>
          </div>

          {/* Help Text */}
          <p className="mt-6 text-sm text-muted-foreground">
            If this problem persists, please{' '}
            <a
              href="mailto:support@triumphus.app"
              className="text-primary hover:underline"
            >
              contact support
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
}
