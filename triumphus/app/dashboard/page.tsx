'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LiquidBackground } from '@/components/effects/LiquidBackground'
import { SpotlightCard } from '@/components/ui/SpotlightCard'

interface Agent {
  id: string
  name: string
  role: string
  status: 'idle' | 'working' | 'blocked'
  currentTask: string | null
  tokensUsed: number
  efficiency: number
}

interface Task {
  id: string
  title: string
  status: 'pending' | 'in_progress' | 'review' | 'completed'
  assignedTo: string
  priority: 'low' | 'medium' | 'high' | 'critical'
}

export default function Dashboard() {
  const [agents] = useState<Agent[]>([
    {
      id: '1',
      name: 'MANAGER-01',
      role: 'Strategic Coordinator',
      status: 'working',
      currentTask: 'Coordinating product launch strategy',
      tokensUsed: 45230,
      efficiency: 94,
    },
    {
      id: '2',
      name: 'DEV-01',
      role: 'Technical Architect',
      status: 'working',
      currentTask: 'Building payment integration API',
      tokensUsed: 89450,
      efficiency: 87,
    },
    {
      id: '3',
      name: 'MARKET-01',
      role: 'Growth Specialist',
      status: 'idle',
      currentTask: null,
      tokensUsed: 32100,
      efficiency: 91,
    },
    {
      id: '4',
      name: 'LEGAL-01',
      role: 'Compliance Manager',
      status: 'working',
      currentTask: 'Reviewing terms of service updates',
      tokensUsed: 15670,
      efficiency: 96,
    },
  ])

  const [tasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Complete payment integration',
      status: 'in_progress',
      assignedTo: 'DEV-01',
      priority: 'critical',
    },
    {
      id: '2',
      title: 'Launch email campaign',
      status: 'review',
      assignedTo: 'MARKET-01',
      priority: 'high',
    },
    {
      id: '3',
      title: 'Update privacy policy',
      status: 'in_progress',
      assignedTo: 'LEGAL-01',
      priority: 'medium',
    },
  ])

  const metrics = {
    totalTokens: 206340,
    totalCost: 412.68,
    totalRevenue: 15840.0,
    activeTasks: 8,
  }

  return (
    <div className="relative min-h-screen">
      <LiquidBackground />

      <div className="relative p-6 md:p-12">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-12">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-[44px] leading-[1.1] tracking-[-0.02em] mb-2">
                <span className="holographic-text">Dashboard</span>
              </h1>
              <p className="text-dim">Monitor and manage your AI workforce</p>
            </div>
            <Link href="/">
              <button className="px-6 py-3 rounded-xl border border-stroke/60 text-primary hover:bg-elev1 transition-colors duration-fast ease-smart">
                ← Back
              </button>
            </Link>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="glass-card p-6 shimmer">
            <div className="text-sm text-dim mb-2 uppercase tracking-wider">Tokens Used</div>
            <div className="text-3xl font-bold holographic-text">{metrics.totalTokens.toLocaleString()}</div>
            <div className="text-xs text-dim mt-1">${metrics.totalCost.toFixed(2)}</div>
          </div>

          <div className="glass-card p-6 shimmer">
            <div className="text-sm text-dim mb-2 uppercase tracking-wider">Revenue</div>
            <div className="text-3xl font-bold holographic-text">${metrics.totalRevenue.toLocaleString()}</div>
            <div className="text-xs text-holo4 mt-1">+24% this week</div>
          </div>

          <div className="glass-card p-6">
            <div className="text-sm text-dim mb-2 uppercase tracking-wider">Active Tasks</div>
            <div className="text-3xl font-bold">{metrics.activeTasks}</div>
            <div className="text-xs text-dim mt-1">In progress</div>
          </div>

          <div className="glass-card p-6">
            <div className="text-sm text-dim mb-2 uppercase tracking-wider">Status</div>
            <div className="text-3xl font-bold text-accent">●</div>
            <div className="text-xs text-dim mt-1">All systems operational</div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-8">
          {/* Agent Network */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-2xl font-bold mb-6">AI Agent Network</h2>

            {agents.map((agent) => (
              <SpotlightCard key={agent.id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-medium mb-1">{agent.name}</h3>
                    <div className="text-sm text-dim">{agent.role}</div>
                  </div>
                  <div className={`text-sm font-medium ${agent.status === 'working' ? 'text-accent' : 'text-dim'}`}>
                    ● {agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
                  </div>
                </div>

                {agent.currentTask && (
                  <div className="bg-elev1/50 border border-stroke/40 rounded-xl p-4 mb-4">
                    <div className="text-xs text-dim mb-1">Current Task</div>
                    <div className="text-sm">{agent.currentTask}</div>
                  </div>
                )}

                <div className="flex justify-between text-sm text-dim mb-2">
                  <div>Tokens: <span className="text-primary">{agent.tokensUsed.toLocaleString()}</span></div>
                  <div>Efficiency: <span className="text-accent">{agent.efficiency}%</span></div>
                </div>

                {/* Efficiency bar */}
                <div className="h-1 bg-stroke/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-500"
                    style={{ width: `${agent.efficiency}%` }}
                  />
                </div>
              </SpotlightCard>
            ))}
          </div>

          {/* Task Queue */}
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Task Queue</h2>
              <button className="px-4 py-2 rounded-xl border border-stroke/60 text-primary hover:bg-elev1 transition-colors duration-fast ease-smart text-sm">
                + New
              </button>
            </div>

            {tasks.map((task) => (
              <div key={task.id} className="glass-card p-6 hover:border-stroke/40 transition-all duration-slow ease-smart">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-medium">{task.title}</h3>
                  <div className={`text-xs px-2 py-1 rounded ${
                    task.priority === 'critical' ? 'bg-red-500/20 text-red-400' :
                    task.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                    task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-dim/20 text-dim'
                  }`}>
                    {task.priority}
                  </div>
                </div>
                <div className="text-xs text-dim mb-2">
                  Assigned to: {task.assignedTo}
                </div>
                <div className={`text-xs font-medium ${
                  task.status === 'completed' ? 'text-accent' :
                  task.status === 'in_progress' ? 'text-blue-400' :
                  task.status === 'review' ? 'text-purple-400' :
                  'text-dim'
                }`}>
                  {task.status.replace('_', ' ').toUpperCase()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Organization Chart */}
        <div className="max-w-7xl mx-auto mt-12">
          <h2 className="text-2xl font-bold mb-6">Organization Structure</h2>
          <div className="glass-card p-8">
            <div className="font-mono text-xs text-dim overflow-x-auto">
              <pre className="leading-relaxed">
{`
               ┌──────────────┐
               │  MANAGER-01  │
               │   ● Working  │
               └──────┬───────┘
                      │
       ┌──────────────┼──────────────┬───────────────┐
       │              │              │               │
  ┌────▼────┐   ┌────▼────┐   ┌────▼────┐   ┌─────▼────┐
  │ DEV-01  │   │MARKET-01│   │LEGAL-01 │   │FINANCE-01│
  │● Working│   │○ Idle   │   │● Working│   │○ Idle    │
  └─────────┘   └─────────┘   └─────────┘   └──────────┘
`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
