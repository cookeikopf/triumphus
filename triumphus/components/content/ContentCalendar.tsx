'use client'

import { useState } from 'react'
import { SpotlightCard } from '@/components/ui/SpotlightCard'

interface ContentItem {
  id: string
  title: string
  type: 'blog' | 'social' | 'seo'
  platform?: string
  scheduledDate: string
  status: 'draft' | 'scheduled' | 'published'
}

export function ContentCalendar() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [contentItems] = useState<ContentItem[]>([
    {
      id: '1',
      title: '10 Tips for Better Productivity',
      type: 'blog',
      scheduledDate: new Date().toISOString(),
      status: 'scheduled',
    },
    {
      id: '2',
      title: 'Product Launch Announcement',
      type: 'social',
      platform: 'twitter',
      scheduledDate: new Date(Date.now() + 86400000).toISOString(),
      status: 'scheduled',
    },
    {
      id: '3',
      title: 'Complete Guide to SEO',
      type: 'seo',
      scheduledDate: new Date(Date.now() + 172800000).toISOString(),
      status: 'draft',
    },
  ])

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    return { firstDay, daysInMonth }
  }

  const { firstDay, daysInMonth } = getDaysInMonth(selectedDate)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  const getContentForDate = (day: number) => {
    const dateStr = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day)
      .toISOString()
      .split('T')[0]
    return contentItems.filter(item => item.scheduledDate.startsWith(dateStr))
  }

  return (
    <div className="space-y-6">
      <SpotlightCard className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Content Calendar</h2>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const newDate = new Date(selectedDate)
                newDate.setMonth(newDate.getMonth() - 1)
                setSelectedDate(newDate)
              }}
              className="px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors"
            >
              ←
            </button>
            <div className="px-4 py-2 font-medium">
              {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <button
              onClick={() => {
                const newDate = new Date(selectedDate)
                newDate.setMonth(newDate.getMonth() + 1)
                setSelectedDate(newDate)
              }}
              className="px-4 py-2 rounded-xl border border-stroke/60 hover:bg-elev1 transition-colors"
            >
              →
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Day Headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-xs text-dim font-medium p-2">
              {day}
            </div>
          ))}

          {/* Empty cells for days before month starts */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {/* Calendar days */}
          {days.map(day => {
            const content = getContentForDate(day)
            const isToday = new Date().getDate() === day &&
              new Date().getMonth() === selectedDate.getMonth() &&
              new Date().getFullYear() === selectedDate.getFullYear()

            return (
              <div
                key={day}
                className={`aspect-square p-2 border rounded-xl transition-all cursor-pointer ${
                  isToday
                    ? 'border-accent bg-accent/10'
                    : 'border-stroke/40 hover:border-stroke/60 hover:bg-elev1'
                }`}
              >
                <div className="text-xs font-medium mb-1">{day}</div>
                <div className="space-y-1">
                  {content.slice(0, 2).map(item => (
                    <div
                      key={item.id}
                      className={`text-[10px] px-1 py-0.5 rounded truncate ${
                        item.type === 'blog' ? 'bg-blue-500/20 text-blue-400' :
                        item.type === 'social' ? 'bg-purple-500/20 text-purple-400' :
                        'bg-accent/20 text-accent'
                      }`}
                      title={item.title}
                    >
                      {item.title.slice(0, 12)}...
                    </div>
                  ))}
                  {content.length > 2 && (
                    <div className="text-[10px] text-dim">+{content.length - 2}</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </SpotlightCard>

      {/* Upcoming Content */}
      <SpotlightCard className="p-6">
        <h3 className="text-lg font-medium mb-4">Upcoming Content</h3>
        <div className="space-y-3">
          {contentItems
            .filter(item => new Date(item.scheduledDate) >= new Date())
            .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
            .slice(0, 5)
            .map(item => (
              <div key={item.id} className="flex items-center gap-4 p-3 bg-elev1/50 border border-stroke/40 rounded-xl">
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  item.type === 'blog' ? 'bg-blue-500/20 text-blue-400' :
                  item.type === 'social' ? 'bg-purple-500/20 text-purple-400' :
                  'bg-accent/20 text-accent'
                }`}>
                  {item.type}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{item.title}</div>
                  <div className="text-xs text-dim">
                    {new Date(item.scheduledDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
                <div className={`px-2 py-1 rounded text-xs ${
                  item.status === 'published' ? 'bg-accent/20 text-accent' :
                  item.status === 'scheduled' ? 'bg-blue-500/20 text-blue-400' :
                  'bg-dim/20 text-dim'
                }`}>
                  {item.status}
                </div>
              </div>
            ))}
        </div>
      </SpotlightCard>
    </div>
  )
}
