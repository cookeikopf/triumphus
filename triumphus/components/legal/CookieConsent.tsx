'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import Link from 'next/link'

interface CookiePreferences {
  necessary: boolean // Always true
  functional: boolean
  analytics: boolean
}

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false)
  const [showCustomize, setShowCustomize] = useState(false)
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    functional: true,
    analytics: true,
  })

  useEffect(() => {
    // Check if user has already set cookie preferences
    const consent = localStorage.getItem('cookie-consent')
    if (!consent) {
      // Show banner after a short delay (better UX)
      setTimeout(() => setShowBanner(true), 1000)
    } else {
      // Load existing preferences
      try {
        const saved = JSON.parse(consent)
        setPreferences(saved)
        applyPreferences(saved)
      } catch (error) {
        console.error('Error loading cookie preferences:', error)
      }
    }
  }, [])

  const applyPreferences = (prefs: CookiePreferences) => {
    // Apply analytics preferences
    if (prefs.analytics) {
      // Enable PostHog or other analytics
      if (typeof window !== 'undefined' && (window as any).posthog) {
        (window as any).posthog.opt_in_capturing()
      }
    } else {
      // Disable analytics
      if (typeof window !== 'undefined' && (window as any).posthog) {
        (window as any).posthog.opt_out_capturing()
      }
    }

    // Store preferences
    localStorage.setItem('cookie-consent', JSON.stringify(prefs))
    localStorage.setItem('cookie-consent-date', new Date().toISOString())
  }

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      functional: true,
      analytics: true,
    }
    setPreferences(allAccepted)
    applyPreferences(allAccepted)
    setShowBanner(false)
  }

  const handleRejectNonEssential = () => {
    const essentialOnly = {
      necessary: true,
      functional: false,
      analytics: false,
    }
    setPreferences(essentialOnly)
    applyPreferences(essentialOnly)
    setShowBanner(false)
  }

  const handleSaveCustom = () => {
    applyPreferences(preferences)
    setShowBanner(false)
    setShowCustomize(false)
  }

  if (!showBanner) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 pb-4 sm:pb-6 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-white mb-2">
                🍪 We Use Cookies
              </h2>

              {!showCustomize ? (
                <>
                  <p className="text-gray-300 text-sm sm:text-base mb-4">
                    We use cookies to enhance your experience, keep you logged in securely, and analyze how you use
                    Triumphus. By clicking "Accept All", you consent to our use of cookies.
                  </p>
                  <p className="text-gray-400 text-xs sm:text-sm mb-6">
                    Learn more in our{' '}
                    <Link href="/legal/cookies" className="text-blue-400 hover:text-blue-300 underline">
                      Cookie Policy
                    </Link>
                    {' '}and{' '}
                    <Link href="/legal/privacy" className="text-blue-400 hover:text-blue-300 underline">
                      Privacy Policy
                    </Link>
                    .
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleAcceptAll}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                    >
                      Accept All
                    </button>
                    <button
                      onClick={handleRejectNonEssential}
                      className="px-6 py-2.5 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors"
                    >
                      Reject Non-Essential
                    </button>
                    <button
                      onClick={() => setShowCustomize(true)}
                      className="px-6 py-2.5 border border-gray-600 hover:bg-gray-800 text-gray-300 font-medium rounded-lg transition-colors"
                    >
                      Customize
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {/* Necessary Cookies */}
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="cookie-necessary"
                        checked={true}
                        disabled
                        className="mt-1 h-4 w-4 rounded border-gray-600 bg-gray-700 opacity-50 cursor-not-allowed"
                      />
                      <div className="flex-1">
                        <label htmlFor="cookie-necessary" className="text-white font-medium cursor-not-allowed">
                          Necessary Cookies <span className="text-xs text-gray-500">(Always Active)</span>
                        </label>
                        <p className="text-gray-400 text-sm mt-1">
                          Essential for authentication, security, and core functionality. Cannot be disabled.
                        </p>
                      </div>
                    </div>

                    {/* Functional Cookies */}
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="cookie-functional"
                        checked={preferences.functional}
                        onChange={(e) => setPreferences({ ...preferences, functional: e.target.checked })}
                        className="mt-1 h-4 w-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-900"
                      />
                      <div className="flex-1">
                        <label htmlFor="cookie-functional" className="text-white font-medium cursor-pointer">
                          Functional Cookies
                        </label>
                        <p className="text-gray-400 text-sm mt-1">
                          Remember your preferences like theme and language settings.
                        </p>
                      </div>
                    </div>

                    {/* Analytics Cookies */}
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="cookie-analytics"
                        checked={preferences.analytics}
                        onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                        className="mt-1 h-4 w-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-900"
                      />
                      <div className="flex-1">
                        <label htmlFor="cookie-analytics" className="text-white font-medium cursor-pointer">
                          Analytics Cookies
                        </label>
                        <p className="text-gray-400 text-sm mt-1">
                          Help us understand how you use the app and improve your experience.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleSaveCustom}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                    >
                      Save Preferences
                    </button>
                    <button
                      onClick={() => setShowCustomize(false)}
                      className="px-6 py-2.5 border border-gray-600 hover:bg-gray-800 text-gray-300 font-medium rounded-lg transition-colors"
                    >
                      Back
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setShowBanner(false)}
              className="flex-shrink-0 p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
              aria-label="Close cookie banner"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
