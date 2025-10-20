'use client'

import { useState, useEffect } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { csrfFetch } from '@/lib/utils/csrf-fetch'

interface SubscriptionData {
  hasActiveSubscription: boolean
  subscription: {
    id: string
    tier: string
    status: string
    currentPeriodEnd: string
    cancelAtPeriodEnd: boolean
    priceAmount: number
  } | null
  user: {
    subscriptionStatus: string
    subscriptionTier: string
  }
}

export function SubscriptionCard() {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(false)

  useEffect(() => {
    fetchSubscription()
  }, [])

  async function fetchSubscription() {
    try {
      const res = await fetch('/api/subscription/status')
      if (res.ok) {
        const data = await res.json()
        setSubscription(data)
      }
    } catch (error) {
      console.error('Failed to fetch subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpgrade(tier: 'starter' | 'pro' | 'agency') {
    setUpgrading(true)
    try {
      const res = await csrfFetch('/api/subscription/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      })

      if (res.ok) {
        const data = await res.json()
        const url = data.data?.url || data.url
        if (url) {
          window.location.href = url
        }
      }
    } catch (error) {
      console.error('Failed to create checkout session:', error)
    } finally {
      setUpgrading(false)
    }
  }

  async function handleManageBilling() {
    try {
      const res = await csrfFetch('/api/subscription/portal', {
        method: 'POST',
      })

      if (res.ok) {
        const data = await res.json()
        const url = data.data?.url || data.url
        if (url) {
          window.location.href = url
        }
      }
    } catch (error) {
      console.error('Failed to open billing portal:', error)
    }
  }

  if (loading) {
    return (
      <SpotlightCard className="p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-stroke/30 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-stroke/30 rounded w-2/3"></div>
        </div>
      </SpotlightCard>
    )
  }

  const tier = subscription?.subscription?.tier || subscription?.user?.subscriptionTier || 'free'
  const status = subscription?.subscription?.status || subscription?.user?.subscriptionStatus || 'trial'

  return (
    <SpotlightCard className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-medium mb-1">Subscription</h3>
          <div className="text-sm text-dim capitalize">{tier} Plan</div>
        </div>
        <div className={`text-sm font-medium px-3 py-1 rounded-full ${
          status === 'active' ? 'bg-accent/20 text-accent' :
          status === 'trialing' ? 'bg-blue-500/20 text-blue-400' :
          status === 'past_due' ? 'bg-red-500/20 text-red-400' :
          'bg-stroke/20 text-dim'
        }`}>
          {status}
        </div>
      </div>

      {subscription?.subscription && (
        <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-4 mb-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-dim mb-1">Monthly Cost</div>
              <div className="font-medium">${(subscription.subscription.priceAmount / 100).toFixed(2)}</div>
            </div>
            <div>
              <div className="text-dim mb-1">Renews On</div>
              <div className="font-medium">
                {new Date(subscription.subscription.currentPeriodEnd).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        {subscription?.hasActiveSubscription ? (
          <button
            onClick={handleManageBilling}
            className="flex-1 px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors text-sm"
          >
            Manage Billing
          </button>
        ) : (
          <>
            <button
              onClick={() => handleUpgrade('starter')}
              disabled={upgrading}
              className="flex-1 px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors text-sm disabled:opacity-50"
            >
              {upgrading ? 'Loading...' : 'Upgrade to Starter'}
            </button>
            <button
              onClick={() => handleUpgrade('pro')}
              disabled={upgrading}
              className="flex-1 px-4 py-2 rounded-xl bg-accent text-black hover:bg-accent/90 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {upgrading ? 'Loading...' : 'Upgrade to Pro'}
            </button>
          </>
        )}
      </div>
    </SpotlightCard>
  )
}
