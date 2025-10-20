'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Cookie, Settings } from 'lucide-react';
import Link from 'next/link';

const COOKIE_CONSENT_KEY = 'triumphus_cookie_consent';

// Extend Window interface for PostHog
declare global {
  interface Window {
    posthog?: {
      opt_in_capturing: () => void;
      opt_out_capturing: () => void;
    };
  }
}

interface CookiePreferences {
  necessary: boolean; // Always true
  functional: boolean;
  analytics: boolean;
  timestamp: number;
}

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    functional: true,
    analytics: false,
    timestamp: Date.now(),
  });

  useEffect(() => {
    // Check if user has already made a choice
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!stored) {
      setShowBanner(true);
    } else {
      const prefs = JSON.parse(stored);
      setPreferences(prefs);
      applyPreferences(prefs);
    }
  }, []);

  const applyPreferences = (prefs: CookiePreferences) => {
    // Apply analytics preferences
    if (typeof window !== 'undefined' && window.posthog) {
      if (prefs.analytics) {
        window.posthog.opt_in_capturing();
      } else {
        window.posthog.opt_out_capturing();
      }
    }

    // Save to localStorage
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(prefs));
  };

  const acceptAll = () => {
    const prefs: CookiePreferences = {
      necessary: true,
      functional: true,
      analytics: true,
      timestamp: Date.now(),
    };
    setPreferences(prefs);
    applyPreferences(prefs);
    setShowBanner(false);
    setShowSettings(false);
  };

  const acceptNecessary = () => {
    const prefs: CookiePreferences = {
      necessary: true,
      functional: false,
      analytics: false,
      timestamp: Date.now(),
    };
    setPreferences(prefs);
    applyPreferences(prefs);
    setShowBanner(false);
    setShowSettings(false);
  };

  const saveCustomPreferences = () => {
    const prefs = {
      ...preferences,
      necessary: true, // Always true
      timestamp: Date.now(),
    };
    setPreferences(prefs);
    applyPreferences(prefs);
    setShowBanner(false);
    setShowSettings(false);
  };

  if (!showBanner) return null;

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
        >
          <div className="container mx-auto max-w-6xl">
            <div className="relative rounded-lg border border-primary/20 bg-background/95 backdrop-blur-lg shadow-2xl p-6">
              {/* Close button */}
              <button
                onClick={() => setShowBanner(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close cookie banner"
              >
                <X className="h-5 w-5" />
              </button>

              {!showSettings ? (
                // Main banner
                <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                  <div className="flex-shrink-0">
                    <Cookie className="h-12 w-12 text-primary" />
                  </div>

                  <div className="flex-1 space-y-2">
                    <h3 className="text-lg font-semibold">We Value Your Privacy</h3>
                    <p className="text-sm text-muted-foreground">
                      We use cookies to enhance your experience, analyze site usage, and improve our services.
                      By clicking "Accept All," you consent to our use of cookies.{' '}
                      <Link href="/legal/privacy" className="text-primary hover:underline">
                        Learn more
                      </Link>
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <Button
                      variant="outline"
                      onClick={() => setShowSettings(true)}
                      className="w-full sm:w-auto"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      Customize
                    </Button>
                    <Button
                      variant="outline"
                      onClick={acceptNecessary}
                      className="w-full sm:w-auto"
                    >
                      Necessary Only
                    </Button>
                    <Button
                      onClick={acceptAll}
                      className="w-full sm:w-auto"
                    >
                      Accept All
                    </Button>
                  </div>
                </div>
              ) : (
                // Settings panel
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Cookie Preferences</h3>
                    <p className="text-sm text-muted-foreground">
                      Choose which cookies you want to accept. Necessary cookies are required for the site to function.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Necessary cookies */}
                    <div className="flex items-start justify-between p-4 rounded-lg bg-secondary/50">
                      <div className="flex-1 mr-4">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-sm">Necessary Cookies</h4>
                          <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                            Always Active
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Essential for the website to function. Includes authentication, security, and basic functionality.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={true}
                        disabled
                        className="mt-1"
                      />
                    </div>

                    {/* Functional cookies */}
                    <div className="flex items-start justify-between p-4 rounded-lg bg-secondary/50">
                      <div className="flex-1 mr-4">
                        <h4 className="font-semibold text-sm mb-1">Functional Cookies</h4>
                        <p className="text-xs text-muted-foreground">
                          Remember your preferences (theme, language) and enhance your experience.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={preferences.functional}
                        onChange={(e) =>
                          setPreferences({ ...preferences, functional: e.target.checked })
                        }
                        className="mt-1"
                      />
                    </div>

                    {/* Analytics cookies */}
                    <div className="flex items-start justify-between p-4 rounded-lg bg-secondary/50">
                      <div className="flex-1 mr-4">
                        <h4 className="font-semibold text-sm mb-1">Analytics Cookies</h4>
                        <p className="text-xs text-muted-foreground">
                          Help us understand how you use the site so we can improve it. All data is anonymized.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={preferences.analytics}
                        onChange={(e) =>
                          setPreferences({ ...preferences, analytics: e.target.checked })
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
                    <Button
                      variant="outline"
                      onClick={() => setShowSettings(false)}
                      className="w-full sm:w-auto"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={acceptNecessary}
                      variant="outline"
                      className="w-full sm:w-auto"
                    >
                      Necessary Only
                    </Button>
                    <Button
                      onClick={saveCustomPreferences}
                      className="w-full sm:flex-1"
                    >
                      Save Preferences
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Export function to check if analytics is enabled
export function isAnalyticsEnabled(): boolean {
  if (typeof window === 'undefined') return false;

  const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
  if (!stored) return false;

  const prefs = JSON.parse(stored) as CookiePreferences;
  return prefs.analytics;
}
