'use client'

import { useState } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'

interface CampaignData {
  name: string
  subject: string
  content: string
  scheduledAt?: string
}

export function CampaignBuilder({ projectId, onComplete }: {
  projectId: string
  onComplete?: (campaignId: string) => void
}) {
  const [campaign, setCampaign] = useState<CampaignData>({
    name: '',
    subject: '',
    content: '',
  })
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(false)

  async function createCampaign() {
    setLoading(true)
    try {
      const res = await fetch('/api/campaigns/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          ...campaign,
        }),
      })

      if (res.ok) {
        const { campaign: created } = await res.json()
        onComplete?.(created.id)
      }
    } catch (error) {
      console.error('Failed to create campaign:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <SpotlightCard className="p-6">
        <h2 className="text-2xl font-bold mb-6">Create Email Campaign</h2>

        <div className="space-y-4">
          {/* Campaign Name */}
          <div>
            <label className="block text-sm font-medium mb-2">Campaign Name</label>
            <input
              type="text"
              value={campaign.name}
              onChange={(e) => setCampaign({ ...campaign, name: e.target.value })}
              placeholder="e.g., Welcome Series, Product Launch"
              className="w-full px-4 py-2 rounded-xl border border-stroke/60 bg-elev0 focus:border-accent focus:outline-none"
            />
          </div>

          {/* Email Subject */}
          <div>
            <label className="block text-sm font-medium mb-2">Subject Line</label>
            <input
              type="text"
              value={campaign.subject}
              onChange={(e) => setCampaign({ ...campaign, subject: e.target.value })}
              placeholder="Write a compelling subject line..."
              className="w-full px-4 py-2 rounded-xl border border-stroke/60 bg-elev0 focus:border-accent focus:outline-none"
            />
            <div className="text-xs text-dim mt-1">
              Length: {campaign.subject.length} characters (recommended: 30-50)
            </div>
          </div>

          {/* Email Content */}
          <div>
            <label className="block text-sm font-medium mb-2">Email Content</label>
            <textarea
              value={campaign.content}
              onChange={(e) => setCampaign({ ...campaign, content: e.target.value })}
              placeholder="Write your email content here... You can use basic HTML."
              rows={12}
              className="w-full px-4 py-2 rounded-xl border border-stroke/60 bg-elev0 focus:border-accent focus:outline-none font-mono text-sm"
            />
            <div className="text-xs text-dim mt-1">
              Tip: Personalize with variables like {`{firstName}`}, {`{email}`}
            </div>
          </div>

          {/* Schedule */}
          <div>
            <label className="block text-sm font-medium mb-2">Schedule (Optional)</label>
            <input
              type="datetime-local"
              value={campaign.scheduledAt || ''}
              onChange={(e) => setCampaign({ ...campaign, scheduledAt: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-stroke/60 bg-elev0 focus:border-accent focus:outline-none"
            />
            <div className="text-xs text-dim mt-1">
              Leave empty to save as draft
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setPreview(!preview)}
              className="flex-1 px-6 py-3 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors"
            >
              {preview ? 'Edit' : 'Preview'}
            </button>
            <button
              onClick={createCampaign}
              disabled={loading || !campaign.name || !campaign.subject || !campaign.content}
              className="flex-1 px-6 py-3 rounded-xl bg-accent text-black hover:bg-accent/90 transition-colors font-medium disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Campaign'}
            </button>
          </div>
        </div>
      </SpotlightCard>

      {/* Preview */}
      {preview && (
        <SpotlightCard className="p-6">
          <h3 className="text-lg font-medium mb-4">Email Preview</h3>
          <div className="bg-white text-black p-6 rounded-xl">
            <div className="border-b border-gray-200 pb-4 mb-4">
              <div className="text-sm text-gray-500 mb-1">Subject:</div>
              <div className="font-medium">{campaign.subject || '(No subject)'}</div>
            </div>
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: campaign.content || '<em>No content</em>' }}
            />
          </div>
        </SpotlightCard>
      )}
    </div>
  )
}
