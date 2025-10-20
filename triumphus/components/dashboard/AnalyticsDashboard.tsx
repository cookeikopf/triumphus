'use client'

import { useState, useEffect } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'

interface AnalyticsData {
  pageViews: { date: string; views: number }[]
  emailSignups: { date: string; signups: number }[]
  conversionRate: number
  avgTimeOnPage: number
  topPages: { name: string; views: number }[]
}

export function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d')

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  async function fetchAnalytics() {
    try {
      // TODO: Replace with actual API endpoint
      // For now, using mock data
      setTimeout(() => {
        const mockData: AnalyticsData = {
          pageViews: Array.from({ length: 7 }, (_, i) => ({
            date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
            views: Math.floor(Math.random() * 500) + 100,
          })),
          emailSignups: Array.from({ length: 7 }, (_, i) => ({
            date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
            signups: Math.floor(Math.random() * 50) + 10,
          })),
          conversionRate: 14.2,
          avgTimeOnPage: 42,
          topPages: [
            { name: 'Product Launch Page', views: 1823 },
            { name: 'Beta Waitlist', views: 456 },
            { name: 'Pricing Page', views: 234 },
          ],
        }
        setAnalytics(mockData)
        setLoading(false)
      }, 500)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <SpotlightCard className="p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-stroke/30 rounded w-1/3 mb-4"></div>
          <div className="h-40 bg-stroke/30 rounded"></div>
        </div>
      </SpotlightCard>
    )
  }

  if (!analytics) return null

  const totalViews = analytics.pageViews.reduce((sum, day) => sum + day.views, 0)
  const totalSignups = analytics.emailSignups.reduce((sum, day) => sum + day.signups, 0)
  const maxViews = Math.max(...analytics.pageViews.map(d => d.views))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Analytics</h2>
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                timeRange === range
                  ? 'bg-accent text-black'
                  : 'border border-stroke/60 hover:bg-elev1'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Total Views</div>
          <div className="text-2xl font-bold">{totalViews.toLocaleString()}</div>
          <div className="text-xs text-holo4 mt-1">+12% vs last period</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Email Signups</div>
          <div className="text-2xl font-bold text-accent">{totalSignups}</div>
          <div className="text-xs text-holo4 mt-1">+24% vs last period</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Conversion Rate</div>
          <div className="text-2xl font-bold text-holo4">{analytics.conversionRate}%</div>
          <div className="text-xs text-holo4 mt-1">+3.2% vs last period</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Avg. Time</div>
          <div className="text-2xl font-bold">{analytics.avgTimeOnPage}s</div>
          <div className="text-xs text-dim mt-1">On landing pages</div>
        </div>
      </div>

      {/* Chart */}
      <SpotlightCard className="p-6">
        <h3 className="text-lg font-medium mb-4">Page Views Over Time</h3>
        <div className="h-64 flex items-end justify-between gap-2">
          {analytics.pageViews.map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full bg-elev1 rounded-t relative group">
                <div
                  className="bg-gradient-to-t from-accent to-holo4 rounded-t transition-all duration-300"
                  style={{
                    height: `${(day.views / maxViews) * 200}px`,
                    minHeight: '20px',
                  }}
                />
                {/* Tooltip */}
                <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {day.views} views
                </div>
              </div>
              <div className="text-xs text-dim text-center">
                {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>

      {/* Top Pages */}
      <SpotlightCard className="p-6">
        <h3 className="text-lg font-medium mb-4">Top Performing Pages</h3>
        <div className="space-y-3">
          {analytics.topPages.map((page, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="text-2xl font-bold text-dim w-8">{i + 1}</div>
              <div className="flex-1">
                <div className="font-medium mb-1">{page.name}</div>
                <div className="h-2 bg-stroke/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all duration-500"
                    style={{
                      width: `${(page.views / analytics.topPages[0].views) * 100}%`,
                    }}
                  />
                </div>
              </div>
              <div className="text-lg font-bold">{page.views.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </SpotlightCard>
    </div>
  )
}
