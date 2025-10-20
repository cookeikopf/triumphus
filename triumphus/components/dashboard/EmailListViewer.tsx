'use client'

import { useState, useEffect } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'

interface EmailSubscriber {
  id: string
  email: string
  status: string
  source: string
  confirmedAt?: string
  createdAt: string
}

export function EmailListViewer() {
  const [subscribers, setSubscribers] = useState<EmailSubscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    confirmed: 0,
    pending: 0,
    unsubscribed: 0,
  })

  useEffect(() => {
    fetchSubscribers()
  }, [])

  async function fetchSubscribers() {
    try {
      // TODO: Replace with actual API endpoint
      // For now, using mock data
      setTimeout(() => {
        const mockData = [
          {
            id: '1',
            email: 'user1@example.com',
            status: 'confirmed',
            source: 'website',
            confirmedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: '2',
            email: 'user2@example.com',
            status: 'confirmed',
            source: 'website',
            confirmedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: '3',
            email: 'user3@example.com',
            status: 'pending',
            source: 'widget',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ]

        setSubscribers(mockData)
        setStats({
          total: 336,
          confirmed: 247,
          pending: 89,
          unsubscribed: 12,
        })
        setLoading(false)
      }, 500)
    } catch (error) {
      console.error('Failed to fetch subscribers:', error)
      setLoading(false)
    }
  }

  async function exportList() {
    // TODO: Implement CSV export
    const csv = subscribers.map(s => `${s.email},${s.status},${s.source},${s.createdAt}`).join('\n')
    const blob = new Blob([`Email,Status,Source,Created\n${csv}`], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `subscribers-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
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

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Email Subscribers</h2>
        <button
          onClick={exportList}
          className="px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors text-sm"
        >
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Total</div>
          <div className="text-2xl font-bold">{stats.total}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Confirmed</div>
          <div className="text-2xl font-bold text-accent">{stats.confirmed}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Pending</div>
          <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs text-dim mb-1">Unsubscribed</div>
          <div className="text-2xl font-bold text-dim">{stats.unsubscribed}</div>
        </div>
      </div>

      {/* Recent Subscribers */}
      <SpotlightCard className="p-6">
        <h3 className="text-lg font-medium mb-4">Recent Subscribers</h3>
        <div className="space-y-3">
          {subscribers.map((subscriber) => (
            <div
              key={subscriber.id}
              className="flex justify-between items-center p-3 bg-elev1/50 border border-stroke/40 rounded-xl"
            >
              <div className="flex-1">
                <div className="font-medium">{subscriber.email}</div>
                <div className="text-xs text-dim">
                  {subscriber.source} · {new Date(subscriber.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className={`text-xs px-2 py-1 rounded ${
                subscriber.status === 'confirmed' ? 'bg-accent/20 text-accent' :
                subscriber.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-dim/20 text-dim'
              }`}>
                {subscriber.status}
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>
    </div>
  )
}
