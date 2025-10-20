'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Hash,
  Brain,
  Zap,
  ArrowRight,
  Clock,
  Shield,
  Target,
  TrendingUp
} from 'lucide-react'

interface Participant {
  name: string
  role: string
  credibility: number
}

interface DebateSession {
  id: string
  topic: string
  type: string
  status: string
  participants: number
  arguments: number
  startedAt: string
}

interface DebateOutcome {
  decision: string
  confidence: number
  consensus: boolean
  actionItems: string[]
  lessonsLearned: string[]
}

interface DebateVisualizationProps {
  projectId: string
  className?: string
}

export function DebateVisualization({ projectId, className = '' }: DebateVisualizationProps) {
  const [activeSessions, setActiveSessions] = useState<DebateSession[]>([])
  const [history, setHistory] = useState<DebateOutcome[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [initiating, setInitiating] = useState(false)
  const [showInitiateForm, setShowInitiateForm] = useState(false)

  // Fetch debate data
  useEffect(() => {
    fetchDebateData()
    // Poll for updates every 10 seconds
    const interval = setInterval(fetchDebateData, 10000)
    return () => clearInterval(interval)
  }, [projectId])

  const fetchDebateData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/debate/initiate?projectId=${projectId}`)
      const data = await response.json()

      if (data.activeSessions) {
        setActiveSessions(data.activeSessions)
        setHistory(data.history)
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch debate data:', error)
    } finally {
      setLoading(false)
    }
  }

  const initiateDebate = async (topic: string, type: string) => {
    try {
      setInitiating(true)
      const response = await fetch('/api/debate/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          topic,
          type,
        })
      })
      const data = await response.json()

      if (data.success) {
        setShowInitiateForm(false)
        await fetchDebateData()
      }
    } catch (error) {
      console.error('Failed to initiate debate:', error)
    } finally {
      setInitiating(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <Zap className="w-4 h-4 text-yellow-500" />
      case 'deliberating':
        return <MessageSquare className="w-4 h-4 text-blue-500" />
      case 'voting':
        return <Users className="w-4 h-4 text-purple-500" />
      case 'concluded':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-500" />
    }
  }

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      strategy_review: 'bg-purple-100 text-purple-700',
      design_decision: 'bg-blue-100 text-blue-700',
      marketing_approach: 'bg-green-100 text-green-700',
      resource_allocation: 'bg-yellow-100 text-yellow-700',
      quality_assessment: 'bg-red-100 text-red-700',
      risk_evaluation: 'bg-orange-100 text-orange-700',
      feature_priority: 'bg-indigo-100 text-indigo-700',
    }
    return colors[type] || 'bg-gray-100 text-gray-700'
  }

  const formatDuration = (startedAt: string) => {
    const start = new Date(startedAt)
    const now = new Date()
    const minutes = Math.floor((now.getTime() - start.getTime()) / 60000)

    if (minutes < 1) return 'Just started'
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-12 ${className}`}>
        <div className="flex items-center space-x-3">
          <Brain className="w-5 h-5 animate-pulse text-purple-500" />
          <span className="text-gray-600">Loading debate data...</span>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Agent Debates</h2>
          <p className="text-sm text-gray-500">
            Collaborative decision making through structured debate
          </p>
        </div>

        <button
          onClick={() => setShowInitiateForm(!showInitiateForm)}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Start Debate</span>
        </button>
      </div>

      {/* Initiate Debate Form */}
      <AnimatePresence>
        {showInitiateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-purple-50 rounded-lg p-4 border border-purple-200"
          >
            <h3 className="font-semibold mb-3">Initiate New Debate</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                initiateDebate(
                  formData.get('topic') as string,
                  formData.get('type') as string
                )
              }}
              className="space-y-3"
            >
              <input
                name="topic"
                type="text"
                placeholder="What should agents debate about?"
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
              <select
                name="type"
                className="w-full px-3 py-2 border rounded-lg"
                required
              >
                <option value="strategy_review">Strategy Review</option>
                <option value="design_decision">Design Decision</option>
                <option value="marketing_approach">Marketing Approach</option>
                <option value="resource_allocation">Resource Allocation</option>
                <option value="quality_assessment">Quality Assessment</option>
                <option value="risk_evaluation">Risk Evaluation</option>
                <option value="feature_priority">Feature Priority</option>
              </select>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={initiating}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {initiating ? 'Initiating...' : 'Start Debate'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowInitiateForm(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg p-4 border"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Total Debates</span>
              <Hash className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-2xl font-bold">{stats.totalDebates}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg p-4 border"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Consensus Rate</span>
              <Users className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-2xl font-bold">
              {(stats.consensusRate * 100).toFixed(0)}%
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg p-4 border"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Avg Confidence</span>
              <Shield className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-2xl font-bold">
              {(stats.averageConfidence * 100).toFixed(0)}%
            </p>
          </motion.div>
        </div>
      )}

      {/* Active Sessions */}
      {activeSessions.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Active Debates</h3>
          <div className="space-y-3">
            {activeSessions.map((session, index) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {getStatusIcon(session.status)}
                      <h4 className="font-medium text-gray-900">{session.topic}</h4>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className={`px-2 py-1 rounded ${getTypeColor(session.type)}`}>
                        {session.type.replace('_', ' ')}
                      </span>
                      <span className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{session.participants} agents</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <MessageSquare className="w-3 h-3" />
                        <span>{session.arguments} arguments</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDuration(session.startedAt)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="ml-4">
                    <div className="relative w-16 h-16">
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                          className="text-gray-200"
                        />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 28}`}
                          strokeDashoffset={`${2 * Math.PI * 28 * (1 - (session.arguments / 20))}`}
                          className="text-purple-500 transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-semibold">{session.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Debate History */}
      {history.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Recent Outcomes</h3>
          <div className="space-y-3">
            {history.slice(0, 5).map((outcome, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-gray-50 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {outcome.consensus ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-yellow-500" />
                    )}
                    <span className="font-medium">
                      {outcome.decision}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Shield className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">
                      {(outcome.confidence * 100).toFixed(0)}% confidence
                    </span>
                  </div>
                </div>

                {/* Action Items */}
                {outcome.actionItems.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Action Items:</p>
                    <div className="space-y-1">
                      {outcome.actionItems.slice(0, 3).map((item, i) => (
                        <div key={i} className="flex items-start space-x-2">
                          <ArrowRight className="w-3 h-3 text-gray-400 mt-0.5" />
                          <p className="text-sm text-gray-600">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Lessons Learned */}
                {outcome.lessonsLearned.length > 0 && (
                  <div className="border-t pt-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Key Insights:</p>
                    <div className="space-y-1">
                      {outcome.lessonsLearned.slice(0, 2).map((lesson, i) => (
                        <div key={i} className="flex items-start space-x-2">
                          <Brain className="w-3 h-3 text-purple-400 mt-0.5" />
                          <p className="text-sm text-gray-600">{lesson}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {activeSessions.length === 0 && history.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No debates yet</p>
          <button
            onClick={() => setShowInitiateForm(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Start First Debate
          </button>
        </div>
      )}
    </div>
  )
}