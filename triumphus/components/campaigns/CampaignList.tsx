'use client'

import { useState, useEffect } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'

interface Campaign {
  id: string
  name: string
  subject: string
  status: string
  recipientCount: number
  sentCount: number
  openedCount: number
  clickedCount: number
  scheduledAt?: string
  sentAt?: string
  createdAt: string
}

export function CampaignList({ projectId }: { projectId: string }) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCampaigns()
  }, [projectId])

  async function fetchCampaigns() {
    try {
      const res = await fetch(`/api/campaigns/list?projectId=${projectId}`)
      if (res.ok) {
        const { campaigns } = await res.json()
        setCampaigns(campaigns)
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
    } finally {
      setLoading(false)
    }
  }

  async function sendCampaign(campaignId: string) {
    if (!confirm('Are you sure you want to send this campaign? This action cannot be undone.')) {
      return
    }

    try {
      const res = await fetch('/api/campaigns/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId }),
      })

      if (res.ok) {
        fetchCampaigns() // Refresh list
      }
    } catch (error) {
      console.error('Failed to send campaign:', error)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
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

  if (campaigns.length === 0) {
    return (
      <SpotlightCard className="p-8 text-center">
        <div className="text-4xl mb-4">📧</div>
        <div className="text-lg font-medium mb-2">No campaigns yet</div>
        <div className="text-dim">Create your first email campaign to get started</div>
      </SpotlightCard>
    )
  }

  return (
    <div className="space-y-4">
      {campaigns.map((campaign) => {
        const openRate = campaign.sentCount > 0
          ? ((campaign.openedCount / campaign.sentCount) * 100).toFixed(1)
          : '0.0'
        const clickRate = campaign.sentCount > 0
          ? ((campaign.clickedCount / campaign.sentCount) * 100).toFixed(1)
          : '0.0'

        return (
          <SpotlightCard key={campaign.id} className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-medium mb-1">{campaign.name}</h3>
                <div className="text-sm text-dim">{campaign.subject}</div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                campaign.status === 'sent' ? 'bg-accent/20 text-accent' :
                campaign.status === 'sending' ? 'bg-blue-500/20 text-blue-400' :
                campaign.status === 'scheduled' ? 'bg-purple-500/20 text-purple-400' :
                campaign.status === 'draft' ? 'bg-dim/20 text-dim' :
                'bg-stroke/20 text-stroke'
              }`}>
                {campaign.status}
              </div>
            </div>

            {campaign.status === 'sent' && (
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-3">
                  <div className="text-xs text-dim mb-1">Sent</div>
                  <div className="text-lg font-bold">{campaign.sentCount.toLocaleString()}</div>
                </div>
                <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-3">
                  <div className="text-xs text-dim mb-1">Opened</div>
                  <div className="text-lg font-bold text-accent">{campaign.openedCount}</div>
                  <div className="text-xs text-dim">{openRate}%</div>
                </div>
                <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-3">
                  <div className="text-xs text-dim mb-1">Clicked</div>
                  <div className="text-lg font-bold text-holo4">{campaign.clickedCount}</div>
                  <div className="text-xs text-dim">{clickRate}%</div>
                </div>
                <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-3">
                  <div className="text-xs text-dim mb-1">Sent At</div>
                  <div className="text-sm font-medium">
                    {campaign.sentAt ? new Date(campaign.sentAt).toLocaleDateString() : '-'}
                  </div>
                </div>
              </div>
            )}

            {campaign.status === 'scheduled' && campaign.scheduledAt && (
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-3 mb-4">
                <div className="text-xs text-purple-400 mb-1">Scheduled for</div>
                <div className="text-sm font-medium">
                  {new Date(campaign.scheduledAt).toLocaleString()}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              {campaign.status === 'draft' && (
                <>
                  <button
                    onClick={() => sendCampaign(campaign.id)}
                    className="flex-1 px-4 py-2 rounded-xl bg-accent text-black hover:bg-accent/90 transition-colors text-sm font-medium"
                  >
                    Send Now
                  </button>
                  <button className="flex-1 px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors text-sm">
                    Edit
                  </button>
                </>
              )}
              {campaign.status === 'sent' && (
                <button className="flex-1 px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors text-sm">
                  View Analytics
                </button>
              )}
            </div>
          </SpotlightCard>
        )
      })}
    </div>
  )
}
