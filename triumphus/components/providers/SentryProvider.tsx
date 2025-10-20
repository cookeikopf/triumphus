/**
 * Sentry Provider Component
 * Initializes Sentry on the client side
 */

'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { initSentry, setUser, clearUser } from '@/lib/monitoring/sentry';

export function SentryProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();

  // Initialize Sentry on mount
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      initSentry(false);
    }
  }, []);

  // Update user context when session changes
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;

    if (session?.user) {
      setUser({
        id: session.user.id || session.user.email || 'unknown',
        email: session.user.email || undefined,
        username: session.user.name || undefined,
      });
    } else {
      clearUser();
    }
  }, [session]);

  return <>{children}</>;
}
