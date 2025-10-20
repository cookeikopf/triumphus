'use client'

import { useState } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'

type ContentType = 'blog' | 'social' | 'seo' | 'ideas'
type Platform = 'twitter' | 'linkedin' | 'facebook' | 'instagram'

export function ContentGenerator() {
  const [contentType, setContentType] = useState<ContentType>('blog')
  const [topic, setTopic] = useState('')
  const [platform, setPlatform] = useState<Platform>('twitter')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  async function generate() {
    setLoading(true)
    setResult(null)

    try {
      const endpoint = `/api/content/generate-${contentType}`
      const body = contentType === 'social'
        ? { topic, platform }
        : { topic }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        const data = await res.json()
        setResult(data)
      }
    } catch (error) {
      console.error('Generation failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <SpotlightCard className="p-6">
        <h2 className="text-2xl font-bold mb-6">AI Content Generator</h2>

        {/* Content Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-3">Content Type</label>
          <div className="grid grid-cols-4 gap-2">
            {(['blog', 'social', 'seo', 'ideas'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setContentType(type)}
                className={`px-4 py-2 rounded-xl transition-all ${
                  contentType === type
                    ? 'bg-accent text-black font-medium'
                    : 'border border-stroke/60 hover:bg-elev1'
                }`}
              >
                {type === 'blog' && '📝 Blog'}
                {type === 'social' && '📱 Social'}
                {type === 'seo' && '🔍 SEO'}
                {type === 'ideas' && '💡 Ideas'}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Topic</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="What do you want to write about?"
            className="w-full px-4 py-2 rounded-xl border border-stroke/60 bg-elev0 focus:border-accent focus:outline-none"
          />
        </div>

        {/* Platform Selection (for social only) */}
        {contentType === 'social' && (
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Platform</label>
            <div className="grid grid-cols-4 gap-2">
              {(['twitter', 'linkedin', 'facebook', 'instagram'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPlatform(p)}
                  className={`px-4 py-2 rounded-xl capitalize transition-all ${
                    platform === p
                      ? 'bg-accent text-black font-medium'
                      : 'border border-stroke/60 hover:bg-elev1'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={generate}
          disabled={loading || !topic}
          className="w-full px-6 py-3 rounded-xl bg-accent text-black hover:bg-accent/90 transition-colors font-medium disabled:opacity-50"
        >
          {loading ? 'Generating...' : `Generate ${contentType.charAt(0).toUpperCase() + contentType.slice(1)}`}
        </button>
      </SpotlightCard>

      {/* Results */}
      {result && (
        <SpotlightCard className="p-6">
          <h3 className="text-lg font-medium mb-4">Generated Content</h3>

          {contentType === 'blog' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs text-dim mb-1">Title</div>
                <div className="text-2xl font-bold">{result.title}</div>
              </div>
              {result.subtitle && (
                <div>
                  <div className="text-xs text-dim mb-1">Subtitle</div>
                  <div className="text-lg text-dim">{result.subtitle}</div>
                </div>
              )}
              <div>
                <div className="text-xs text-dim mb-1">Meta Description</div>
                <div className="text-sm">{result.metaDescription}</div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">Keywords</div>
                <div className="flex flex-wrap gap-2">
                  {result.keywords?.map((kw: string, i: number) => (
                    <span key={i} className="px-2 py-1 bg-elev1 rounded text-xs">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">Reading Time</div>
                <div className="text-sm">{result.readingTime} minutes</div>
              </div>
              <div>
                <div className="text-xs text-dim mb-2">Content</div>
                <div className="bg-elev1 border border-stroke/40 rounded-xl p-4 prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-sm">
                    {result.content}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {contentType === 'social' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs text-dim mb-1">Platform</div>
                <div className="capitalize font-medium">{result.platform}</div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">Post</div>
                <div className="bg-elev1 border border-stroke/40 rounded-xl p-4">
                  {result.content}
                </div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">Character Count</div>
                <div className="text-sm">{result.characterCount} characters</div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">Hashtags</div>
                <div className="flex flex-wrap gap-2">
                  {result.hashtags?.map((tag: string, i: number) => (
                    <span key={i} className="text-accent">#{tag}</span>
                  ))}
                </div>
              </div>
              {result.imagePrompt && (
                <div>
                  <div className="text-xs text-dim mb-1">Image Suggestion</div>
                  <div className="text-sm text-dim">{result.imagePrompt}</div>
                </div>
              )}
            </div>
          )}

          {contentType === 'seo' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs text-dim mb-1">SEO Title</div>
                <div className="text-xl font-bold">{result.title}</div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">URL Slug</div>
                <div className="font-mono text-sm text-accent">{result.slug}</div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">Meta Description</div>
                <div className="text-sm">{result.metaDescription}</div>
              </div>
              <div>
                <div className="text-xs text-dim mb-1">Keywords</div>
                <div className="flex flex-wrap gap-2">
                  {result.keywords?.map((kw: string, i: number) => (
                    <span key={i} className="px-2 py-1 bg-elev1 rounded text-xs">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-dim mb-2">Content</div>
                <div className="bg-elev1 border border-stroke/40 rounded-xl p-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm">
                    {result.content}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {contentType === 'ideas' && (
            <div className="space-y-2">
              {result.ideas?.map((idea: string, i: number) => (
                <div key={i} className="p-3 bg-elev1 border border-stroke/40 rounded-xl">
                  <div className="flex items-start gap-3">
                    <div className="text-accent font-bold">{i + 1}</div>
                    <div className="flex-1">{idea}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify(result, null, 2))
            }}
            className="mt-4 w-full px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors"
          >
            Copy to Clipboard
          </button>
        </SpotlightCard>
      )}
    </div>
  )
}
