'use client'

import { useState, useEffect } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import Link from 'next/link'

interface LandingPage {
  id: string
  name: string
  url: string
  customDomain?: string
  emailsCollected: number
  visitors: number
  conversionRate: number
  createdAt: string
}

export function LandingPagesManager() {
  const [pages, setPages] = useState<LandingPage[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPages()
  }, [])

  async function fetchPages() {
    try {
      // TODO: Replace with actual API endpoint
      // For now, using mock data
      setTimeout(() => {
        setPages([
          {
            id: '1',
            name: 'Product Launch Page',
            url: 'https://example-product.vercel.app',
            customDomain: 'product.example.com',
            emailsCollected: 247,
            visitors: 1823,
            conversionRate: 13.5,
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: '2',
            name: 'Beta Waitlist',
            url: 'https://beta-waitlist.vercel.app',
            emailsCollected: 89,
            visitors: 456,
            conversionRate: 19.5,
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ])
        setLoading(false)
      }, 500)
    } catch (error) {
      console.error('Failed to fetch landing pages:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Landing Pages</h2>
        </div>
        {[1, 2].map((i) => (
          <SpotlightCard key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-6 bg-stroke/30 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-stroke/30 rounded w-2/3"></div>
            </div>
          </SpotlightCard>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Landing Pages</h2>
        <Link href="/start">
          <button className="px-4 py-2 rounded-xl bg-accent text-black hover:bg-accent/90 transition-colors text-sm font-medium">
            + Create New
          </button>
        </Link>
      </div>

      {pages.length === 0 ? (
        <SpotlightCard className="p-8 text-center">
          <div className="text-dim mb-4">No landing pages yet</div>
          <Link href="/start">
            <button className="px-6 py-3 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors">
              Create Your First Page
            </button>
          </Link>
        </SpotlightCard>
      ) : (
        pages.map((page) => (
          <SpotlightCard key={page.id} className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-medium mb-1">{page.name}</h3>
                <a
                  href={page.customDomain ? `https://${page.customDomain}` : page.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-accent hover:underline"
                >
                  {page.customDomain || page.url}
                </a>
              </div>
              <div className="text-xs text-dim">
                {new Date(page.createdAt).toLocaleDateString()}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-3">
                <div className="text-xs text-dim mb-1">Visitors</div>
                <div className="text-xl font-bold">{page.visitors.toLocaleString()}</div>
              </div>
              <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-3">
                <div className="text-xs text-dim mb-1">Emails</div>
                <div className="text-xl font-bold text-accent">{page.emailsCollected}</div>
              </div>
              <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-3">
                <div className="text-xs text-dim mb-1">Conversion</div>
                <div className="text-xl font-bold text-holo4">{page.conversionRate}%</div>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors text-sm">
                View Analytics
              </button>
              <button className="flex-1 px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors text-sm">
                Edit Page
              </button>
            </div>
          </SpotlightCard>
        ))
      )}
    </div>
  )
}
