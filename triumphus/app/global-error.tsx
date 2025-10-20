'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to console
    console.error('Global error boundary caught:', error);

    // Send to Sentry in production
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SENTRY_DSN) {
      import('@sentry/nextjs').then((Sentry) => {
        Sentry.captureException(error, {
          tags: {
            errorBoundary: 'global',
          },
          extra: {
            digest: error.digest,
          },
        })
      })
    }
  }, [error]);

  return (
    <html>
      <body>
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: 'linear-gradient(to bottom, #ffffff, #f3f4f6)'
        }}>
          <div style={{
            maxWidth: '600px',
            width: '100%',
            padding: '48px',
            borderRadius: '12px',
            background: 'white',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
          }}>
            {/* Error Icon */}
            <div style={{
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'center'
            }}>
              <div style={{
                padding: '16px',
                borderRadius: '50%',
                background: '#fee2e2'
              }}>
                <AlertTriangle style={{
                  width: '48px',
                  height: '48px',
                  color: '#dc2626'
                }} />
              </div>
            </div>

            {/* Error Message */}
            <h1 style={{
              fontSize: '32px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#111827'
            }}>
              Application Error
            </h1>
            <p style={{
              color: '#6b7280',
              marginBottom: '32px',
              fontSize: '16px'
            }}>
              A critical error occurred. Please try refreshing the page or contact support if the problem persists.
            </p>

            {/* Error Details (Development only) */}
            {process.env.NODE_ENV === 'development' && (
              <details style={{
                marginBottom: '24px',
                textAlign: 'left'
              }}>
                <summary style={{
                  cursor: 'pointer',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  color: '#6b7280',
                  marginBottom: '8px'
                }}>
                  Error Details (Development)
                </summary>
                <div style={{
                  padding: '16px',
                  borderRadius: '8px',
                  background: '#fee2e2',
                  border: '1px solid #fecaca'
                }}>
                  <p style={{
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    color: '#dc2626',
                    wordBreak: 'break-all'
                  }}>
                    {error.message}
                  </p>
                  {error.digest && (
                    <p style={{
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      color: '#6b7280',
                      marginTop: '8px'
                    }}>
                      Digest: {error.digest}
                    </p>
                  )}
                </div>
              </details>
            )}

            {/* Action Button */}
            <button
              onClick={reset}
              style={{
                padding: '12px 32px',
                fontSize: '16px',
                fontWeight: '600',
                color: 'white',
                background: '#8b5cf6',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'background 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#7c3aed'}
              onMouseOut={(e) => e.currentTarget.style.background = '#8b5cf6'}
            >
              <RefreshCw style={{ width: '16px', height: '16px' }} />
              Try Again
            </button>

            {/* Help Text */}
            <p style={{
              marginTop: '24px',
              fontSize: '14px',
              color: '#6b7280'
            }}>
              Need help?{' '}
              <a
                href="mailto:support@triumphus.app"
                style={{
                  color: '#8b5cf6',
                  textDecoration: 'underline'
                }}
              >
                Contact Support
              </a>
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}
