'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LiquidBackground } from '@/components/effects/LiquidBackground'
import { SubscriptionCard } from '@/components/dashboard/SubscriptionCard'
import { LandingPagesManager } from '@/components/dashboard/LandingPagesManager'
import { EmailListViewer } from '@/components/dashboard/EmailListViewer'
import { AnalyticsDashboard } from '@/components/dashboard/AnalyticsDashboard'

type Tab = 'overview' | 'pages' | 'emails' | 'analytics'

export default function DashboardV2() {
  const [activeTab, setActiveTab] = useState<Tab>('overview')

  return (
    <div className="relative min-h-screen">
      <LiquidBackground />

      <div className="relative p-6 md:p-12">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-[44px] leading-[1.1] tracking-[-0.02em] mb-2">
                <span className="holographic-text">Dashboard</span>
              </h1>
              <p className="text-dim">Manage your landing pages, subscribers, and analytics</p>
            </div>
            <Link href="/">
              <button className="px-6 py-3 rounded-xl border border-stroke/60 text-primary hover:bg-elev1 transition-colors duration-fast ease-smart">
                ← Back
              </button>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto mb-8">
          <div className="flex gap-2 p-1 bg-elev0/50 border border-stroke/40 rounded-xl w-fit">
            {([
              { id: 'overview', label: 'Overview' },
              { id: 'pages', label: 'Landing Pages' },
              { id: 'emails', label: 'Email List' },
              { id: 'analytics', label: 'Analytics' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-accent text-black font-medium'
                    : 'text-dim hover:text-primary hover:bg-elev1/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'pages' && <LandingPagesManager />}
          {activeTab === 'emails' && <EmailListViewer />}
          {activeTab === 'analytics' && <AnalyticsDashboard />}
        </div>
      </div>
    </div>
  )
}

function OverviewTab() {
  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Left Column - Quick Stats */}
      <div className="lg:col-span-2 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="glass-card p-6 shimmer">
            <div className="text-sm text-dim mb-2 uppercase tracking-wider">Total Pages</div>
            <div className="text-3xl font-bold holographic-text">2</div>
            <div className="text-xs text-holo4 mt-1">1 active</div>
          </div>

          <div className="glass-card p-6 shimmer">
            <div className="text-sm text-dim mb-2 uppercase tracking-wider">Email Subscribers</div>
            <div className="text-3xl font-bold holographic-text">336</div>
            <div className="text-xs text-holo4 mt-1">+24% this week</div>
          </div>

          <div className="glass-card p-6">
            <div className="text-sm text-dim mb-2 uppercase tracking-wider">Conversion</div>
            <div className="text-3xl font-bold">14.2%</div>
            <div className="text-xs text-dim mt-1">Above average</div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/start">
              <div className="glass-card p-6 hover:border-stroke/40 transition-all cursor-pointer group">
                <div className="text-4xl mb-3">🚀</div>
                <h3 className="text-lg font-medium mb-1 group-hover:text-accent transition-colors">
                  Create Landing Page
                </h3>
                <p className="text-sm text-dim">Start collecting emails in minutes</p>
              </div>
            </Link>

            <div className="glass-card p-6 hover:border-stroke/40 transition-all cursor-pointer group">
              <div className="text-4xl mb-3">✉️</div>
              <h3 className="text-lg font-medium mb-1 group-hover:text-accent transition-colors">
                Send Campaign
              </h3>
              <p className="text-sm text-dim">Email your subscribers (Coming Soon)</p>
            </div>

            <div className="glass-card p-6 hover:border-stroke/40 transition-all cursor-pointer group">
              <div className="text-4xl mb-3">📊</div>
              <h3 className="text-lg font-medium mb-1 group-hover:text-accent transition-colors">
                View Analytics
              </h3>
              <p className="text-sm text-dim">Track your performance</p>
            </div>

            <div className="glass-card p-6 hover:border-stroke/40 transition-all cursor-pointer group">
              <div className="text-4xl mb-3">🎨</div>
              <h3 className="text-lg font-medium mb-1 group-hover:text-accent transition-colors">
                Customize Design
              </h3>
              <p className="text-sm text-dim">Edit your landing pages</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Recent Activity</h2>
          <div className="glass-card p-6">
            <div className="space-y-3">
              {[
                {
                  icon: '✅',
                  text: 'New subscriber: user@example.com',
                  time: '2 minutes ago',
                  color: 'text-accent',
                },
                {
                  icon: '👁️',
                  text: '15 new visitors on Product Launch Page',
                  time: '1 hour ago',
                  color: 'text-holo4',
                },
                {
                  icon: '✅',
                  text: 'New subscriber: another@example.com',
                  time: '3 hours ago',
                  color: 'text-accent',
                },
                {
                  icon: '🚀',
                  text: 'Landing page "Beta Waitlist" deployed',
                  time: '1 day ago',
                  color: 'text-blue-400',
                },
              ].map((activity, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 bg-elev1/50 border border-stroke/40 rounded-xl"
                >
                  <div className="text-xl">{activity.icon}</div>
                  <div className="flex-1">
                    <div className="font-medium">{activity.text}</div>
                    <div className="text-xs text-dim mt-1">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Subscription & Resources */}
      <div className="space-y-6">
        {/* Subscription */}
        <SubscriptionCard />

        {/* Help & Resources */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-medium mb-4">Help & Resources</h3>
          <div className="space-y-3 text-sm">
            <a
              href="#"
              className="flex items-center gap-2 p-2 hover:bg-elev1 rounded-lg transition-colors"
            >
              <span>📖</span>
              <span>Documentation</span>
            </a>
            <a
              href="#"
              className="flex items-center gap-2 p-2 hover:bg-elev1 rounded-lg transition-colors"
            >
              <span>💬</span>
              <span>Community Support</span>
            </a>
            <a
              href="#"
              className="flex items-center gap-2 p-2 hover:bg-elev1 rounded-lg transition-colors"
            >
              <span>🎥</span>
              <span>Video Tutorials</span>
            </a>
            <a
              href="#"
              className="flex items-center gap-2 p-2 hover:bg-elev1 rounded-lg transition-colors"
            >
              <span>📧</span>
              <span>Contact Support</span>
            </a>
          </div>
        </div>

        {/* Usage Stats */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-medium mb-4">Usage Stats</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dim">Pages Created</span>
                <span className="font-medium">2 / 5</span>
              </div>
              <div className="h-2 bg-stroke/30 rounded-full overflow-hidden">
                <div className="h-full bg-accent rounded-full" style={{ width: '40%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dim">Email Subscribers</span>
                <span className="font-medium">336 / 1,000</span>
              </div>
              <div className="h-2 bg-stroke/30 rounded-full overflow-hidden">
                <div className="h-full bg-holo4 rounded-full" style={{ width: '33.6%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dim">API Tokens</span>
                <span className="font-medium">45K / 200K</span>
              </div>
              <div className="h-2 bg-stroke/30 rounded-full overflow-hidden">
                <div className="h-full bg-blue-400 rounded-full" style={{ width: '22.5%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
