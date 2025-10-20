'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Brain,
  Target,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Play,
  Pause,
  BarChart3,
  Mail,
  Globe,
  Lightbulb
} from 'lucide-react'

interface PerformanceMetric {
  name: string
  currentValue: number
  previousValue?: number
  change?: number
  changePercent?: number
  trend: 'improving' | 'declining' | 'stable'
  significance: 'high' | 'medium' | 'low'
  recommendation?: string
}

interface LearningOutcome {
  agentId: string
  insight: string
  confidence: number
  actionableRecommendation: string
  expectedImprovement?: number
  appliedAt?: Date
}

interface FeedbackSummary {
  overallHealth: 'excellent' | 'good' | 'needs_attention' | 'poor'
  metrics: PerformanceMetric[]
  learnings: LearningOutcome[]
  recommendations: string[]
}

interface FeedbackDashboardProps {
  projectId: string
  className?: string
}

export function FeedbackDashboard({ projectId, className = '' }: FeedbackDashboardProps) {
  const [summary, setSummary] = useState<FeedbackSummary | null>(null)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Fetch initial data
  useEffect(() => {
    fetchFeedbackData()
    checkMonitoringStatus()
  }, [projectId])

  const fetchFeedbackData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/feedback/collect?projectId=${projectId}`)
      const data = await response.json()

      if (data.summary) {
        setSummary(data.summary)
        setLastUpdated(new Date())
      }
    } catch (error) {
      console.error('Failed to fetch feedback data:', error)
    } finally {
      setLoading(false)
    }
  }

  const checkMonitoringStatus = async () => {
    try {
      const response = await fetch(`/api/feedback/monitor?projectId=${projectId}`)
      const data = await response.json()
      setIsMonitoring(data.monitoring?.active || false)
    } catch (error) {
      console.error('Failed to check monitoring status:', error)
    }
  }

  const toggleMonitoring = async () => {
    try {
      const response = await fetch('/api/feedback/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          action: isMonitoring ? 'stop' : 'start'
        })
      })
      const data = await response.json()

      if (data.success) {
        setIsMonitoring(!isMonitoring)
        if (data.finalSummary) {
          fetchFeedbackData() // Refresh data after stopping
        }
      }
    } catch (error) {
      console.error('Failed to toggle monitoring:', error)
    }
  }

  const triggerManualCollection = async () => {
    try {
      setRefreshing(true)
      const response = await fetch('/api/feedback/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId })
      })
      const data = await response.json()

      if (data.success && data.summary) {
        setSummary(prev => ({
          ...prev!,
          ...data.summary
        }))
        setLastUpdated(new Date())
      }
    } catch (error) {
      console.error('Failed to trigger collection:', error)
    } finally {
      setRefreshing(false)
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'declining':
        return <TrendingDown className="w-4 h-4 text-red-500" />
      default:
        return <Minus className="w-4 h-4 text-gray-500" />
    }
  }

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'excellent':
        return 'text-green-500 bg-green-50 border-green-200'
      case 'good':
        return 'text-blue-500 bg-blue-50 border-blue-200'
      case 'needs_attention':
        return 'text-yellow-500 bg-yellow-50 border-yellow-200'
      case 'poor':
        return 'text-red-500 bg-red-50 border-red-200'
      default:
        return 'text-gray-500 bg-gray-50 border-gray-200'
    }
  }

  const getMetricIcon = (metricName: string) => {
    if (metricName.toLowerCase().includes('email')) {
      return <Mail className="w-4 h-4" />
    }
    if (metricName.toLowerCase().includes('page') || metricName.toLowerCase().includes('site')) {
      return <Globe className="w-4 h-4" />
    }
    return <BarChart3 className="w-4 h-4" />
  }

  const formatValue = (value: number | string | boolean) => {
    if (typeof value === 'number') {
      if (value < 1) {
        return `${(value * 100).toFixed(1)}%`
      }
      return value.toLocaleString()
    }
    return String(value)
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-12 ${className}`}>
        <div className="flex items-center space-x-3">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
          <span className="text-gray-600">Loading feedback data...</span>
        </div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className={`text-center p-12 ${className}`}>
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No feedback data available yet</p>
        <button
          onClick={triggerManualCollection}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Collect Initial Feedback
        </button>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance Dashboard</h2>
          <p className="text-sm text-gray-500">
            Real-time metrics and learning insights
            {lastUpdated && (
              <span className="ml-2">
                • Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Manual Refresh Button */}
          <button
            onClick={triggerManualCollection}
            disabled={refreshing}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {/* Monitoring Toggle */}
          <button
            onClick={toggleMonitoring}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
              isMonitoring
                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            {isMonitoring ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Stop Monitoring</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Start Monitoring</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Overall Health Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-xl border-2 ${getHealthColor(summary.overallHealth)}`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-1">Overall Health</h3>
            <p className="text-2xl font-bold capitalize">{summary.overallHealth.replace('_', ' ')}</p>
          </div>
          <Activity className="w-12 h-12 opacity-50" />
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {summary.metrics.map((metric, index) => (
            <motion.div
              key={metric.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-lg border p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getMetricIcon(metric.name)}
                  <h4 className="font-medium text-gray-700 text-sm">
                    {metric.name.replace(/([A-Z])/g, ' $1').trim()}
                  </h4>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${
                  metric.significance === 'high' ? 'bg-red-100 text-red-600' :
                  metric.significance === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {metric.significance}
                </span>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatValue(metric.currentValue)}
                  </p>
                  {metric.previousValue !== undefined && (
                    <p className="text-xs text-gray-500">
                      from {formatValue(metric.previousValue)}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end">
                  <div className="flex items-center space-x-1">
                    {getTrendIcon(metric.trend)}
                    {metric.changePercent !== undefined && (
                      <span className={`text-sm font-medium ${
                        metric.trend === 'improving' ? 'text-green-500' :
                        metric.trend === 'declining' ? 'text-red-500' :
                        'text-gray-500'
                      }`}>
                        {Math.abs(metric.changePercent).toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 capitalize">
                    {metric.trend}
                  </span>
                </div>
              </div>

              {metric.recommendation && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-gray-600">{metric.recommendation}</p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Learning Insights */}
      {summary.learnings.length > 0 && (
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Brain className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Agent Learning Insights</h3>
          </div>

          <div className="space-y-3">
            {summary.learnings.map((learning, index) => (
              <motion.div
                key={`${learning.agentId}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-sm font-semibold text-purple-600">
                      {learning.agentId} Agent
                    </span>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-purple-500 rounded-full"
                          style={{ width: `${learning.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">
                        {(learning.confidence * 100).toFixed(0)}% confidence
                      </span>
                    </div>
                  </div>
                  {learning.expectedImprovement && (
                    <span className="text-sm font-medium text-green-600">
                      +{learning.expectedImprovement}% expected
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-700 mb-2">{learning.insight}</p>

                <div className="flex items-start space-x-2">
                  <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5" />
                  <p className="text-sm text-gray-600">
                    {learning.actionableRecommendation}
                  </p>
                </div>

                {learning.appliedAt && (
                  <div className="flex items-center space-x-1 mt-2">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span className="text-xs text-gray-500">
                      Applied {new Date(learning.appliedAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Top Recommendations */}
      {summary.recommendations.length > 0 && (
        <div className="bg-blue-50 rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Target className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Priority Actions</h3>
          </div>

          <div className="space-y-2">
            {summary.recommendations.map((rec, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start space-x-3"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold">
                  {index + 1}
                </span>
                <p className="text-sm text-gray-700 flex-1">{rec}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}