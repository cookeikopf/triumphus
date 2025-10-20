'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Zap,
  TrendingUp,
  TrendingDown,
  Users,
  Gavel,
  AlertCircle,
  Activity,
  DollarSign,
  Clock,
  Cpu,
  Globe,
  Package,
  BarChart3,
  Info,
  ChevronRight
} from 'lucide-react'

interface SystemHealth {
  overall: 'excellent' | 'good' | 'warning' | 'critical'
  metrics: {
    agentPerformance: number
    resourceUtilization: number
    taskCompletionRate: number
    errorRate: number
    learningRate: number
    consensusRate: number
  }
  recommendations: string[]
  alertCount: number
}

interface ResourceAllocation {
  allocations: Record<string, number>
  limits: Record<string, number>
  usage: Record<string, number>
  efficiency: number
  lastUpdated: string
}

interface CouncilDashboardProps {
  projectId: string
  className?: string
}

export function CouncilDashboard({ projectId, className = '' }: CouncilDashboardProps) {
  const [health, setHealth] = useState<SystemHealth | null>(null)
  const [resources, setResources] = useState<ResourceAllocation | null>(null)
  const [decisions, setDecisions] = useState<any>(null)
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showDecisionForm, setShowDecisionForm] = useState(false)
  const [proposing, setProposing] = useState(false)

  // Fetch Council data
  useEffect(() => {
    fetchCouncilData()
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchCouncilData, 30000)
    return () => clearInterval(interval)
  }, [projectId])

  const fetchCouncilData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/council/status?projectId=${projectId}`)
      const data = await response.json()

      if (data.health) {
        setHealth(data.health)
        setResources(data.resources)
        setDecisions(data.decisions)
        setAlerts(data.alerts)
      }
    } catch (error) {
      console.error('Failed to fetch Council data:', error)
    } finally {
      setLoading(false)
    }
  }

  const proposeDecision = async (formData: FormData) => {
    try {
      setProposing(true)
      const response = await fetch('/api/council/decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          type: formData.get('type'),
          description: formData.get('description'),
          rationale: formData.get('rationale'),
          reversible: formData.get('reversible') === 'true',
        })
      })
      const data = await response.json()

      if (data.success) {
        setShowDecisionForm(false)
        await fetchCouncilData()
      }
    } catch (error) {
      console.error('Failed to propose decision:', error)
    } finally {
      setProposing(false)
    }
  }

  const acknowledgeAlert = async (alertId: string) => {
    try {
      const response = await fetch('/api/council/decision', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId })
      })

      if (response.ok) {
        setAlerts(alerts.filter(a => a.id !== alertId))
      }
    } catch (error) {
      console.error('Failed to acknowledge alert:', error)
    }
  }

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'excellent':
        return 'text-green-500 bg-green-50 border-green-200'
      case 'good':
        return 'text-blue-500 bg-blue-50 border-blue-200'
      case 'warning':
        return 'text-yellow-500 bg-yellow-50 border-yellow-200'
      case 'critical':
        return 'text-red-500 bg-red-50 border-red-200'
      default:
        return 'text-gray-500 bg-gray-50 border-gray-200'
    }
  }

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-orange-500" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      default:
        return <Info className="w-5 h-5 text-blue-500" />
    }
  }

  const getResourceIcon = (resource: string) => {
    switch (resource.toLowerCase()) {
      case 'tokens':
        return <Zap className="w-4 h-4" />
      case 'budget':
        return <DollarSign className="w-4 h-4" />
      case 'time':
        return <Clock className="w-4 h-4" />
      case 'compute':
        return <Cpu className="w-4 h-4" />
      case 'api_calls':
        return <Globe className="w-4 h-4" />
      case 'deployments':
        return <Package className="w-4 h-4" />
      default:
        return <BarChart3 className="w-4 h-4" />
    }
  }

  const formatResourceValue = (resource: string, value: number) => {
    switch (resource.toLowerCase()) {
      case 'tokens':
        return value.toLocaleString()
      case 'budget':
        return `$${value}`
      case 'time':
        return `${value}h`
      case 'compute':
        return `${value} units`
      case 'api_calls':
        return value.toLocaleString()
      case 'deployments':
        return value.toString()
      default:
        return value.toString()
    }
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-12 ${className}`}>
        <div className="flex items-center space-x-3">
          <Shield className="w-5 h-5 animate-pulse text-purple-500" />
          <span className="text-gray-600">Loading Council status...</span>
        </div>
      </div>
    )
  }

  if (!health) {
    return (
      <div className={`text-center p-12 ${className}`}>
        <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">The Council has not convened yet</p>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">The Council</h2>
          <p className="text-sm text-gray-500">
            Meta-governance and strategic oversight
          </p>
        </div>

        <button
          onClick={() => setShowDecisionForm(!showDecisionForm)}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
        >
          <Gavel className="w-4 h-4" />
          <span>Propose Decision</span>
        </button>
      </div>

      {/* System Health */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-xl border-2 ${getHealthColor(health.overall)}`}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold mb-1">System Health</h3>
            <p className="text-2xl font-bold capitalize">{health.overall}</p>
          </div>
          <Activity className="w-12 h-12 opacity-50" />
        </div>

        {/* Health Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(health.metrics).map(([key, value]) => (
            <div key={key} className="bg-white/50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </p>
              <div className="flex items-center space-x-2">
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      value > 0.7 ? 'bg-green-500' :
                      value > 0.4 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${value * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium">
                  {(value * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Recommendations */}
        {health.recommendations.length > 0 && (
          <div className="mt-4 pt-4 border-t border-current/20">
            <p className="text-sm font-medium mb-2">Recommendations:</p>
            <ul className="space-y-1">
              {health.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start space-x-2 text-sm">
                  <ChevronRight className="w-3 h-3 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Active Alerts</h3>
          {alerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-lg border p-4 flex items-start justify-between"
            >
              <div className="flex items-start space-x-3">
                {getAlertIcon(alert.severity)}
                <div>
                  <p className="font-medium text-gray-900">{alert.message}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => acknowledgeAlert(alert.id)}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                Acknowledge
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Resource Allocation */}
      {resources && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Resource Allocation</h3>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">Overall Efficiency</span>
              <span className="text-lg font-bold text-purple-600">
                {(resources.efficiency * 100).toFixed(0)}%
              </span>
            </div>

            <div className="space-y-3">
              {Object.keys(resources.allocations).map((resource) => {
                const allocation = resources.allocations[resource]
                const usage = resources.usage[resource] || 0
                const limit = resources.limits[resource] || 1
                const percentage = (usage / limit) * 100

                return (
                  <div key={resource} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        {getResourceIcon(resource)}
                        <span className="font-medium capitalize">
                          {resource.replace('_', ' ')}
                        </span>
                      </div>
                      <span className="text-gray-600">
                        {formatResourceValue(resource, usage)} / {formatResourceValue(resource, limit)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          percentage > 90 ? 'bg-red-500' :
                          percentage > 70 ? 'bg-yellow-500' :
                          percentage > 50 ? 'bg-blue-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            <p className="text-xs text-gray-500 mt-4">
              Last updated: {new Date(resources.lastUpdated).toLocaleTimeString()}
            </p>
          </div>
        </div>
      )}

      {/* Decisions Summary */}
      {decisions && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Council Decisions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-white rounded-lg border p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Total</span>
                <Gavel className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-2xl font-bold">{decisions.total}</p>
            </div>
            <div className="bg-white rounded-lg border p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Approved</span>
                <CheckCircle className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-2xl font-bold text-green-600">{decisions.approved}</p>
            </div>
            <div className="bg-white rounded-lg border p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Pending</span>
                <Clock className="w-4 h-4 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold text-yellow-600">{decisions.pending}</p>
            </div>
          </div>

          {/* Recent Decisions */}
          {decisions.recent && decisions.recent.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Recent Decisions:</p>
              {decisions.recent.map((decision: any, index: number) => (
                <div key={index} className="flex items-center space-x-3 text-sm">
                  {decision.approved ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  <span className="flex-1">{decision.description}</span>
                  {decision.implementedAt && (
                    <span className="text-xs text-gray-500">
                      {new Date(decision.implementedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Decision Proposal Form */}
      <AnimatePresence>
        {showDecisionForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-purple-50 rounded-lg p-4 border border-purple-200"
          >
            <h3 className="font-semibold mb-3">Propose Decision to The Council</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                proposeDecision(new FormData(e.currentTarget))
              }}
              className="space-y-3"
            >
              <select
                name="type"
                className="w-full px-3 py-2 border rounded-lg"
                required
              >
                <option value="">Select decision type...</option>
                <option value="resource_allocation">Resource Allocation</option>
                <option value="strategic_pivot">Strategic Pivot</option>
                <option value="quality_override">Quality Override</option>
                <option value="agent_intervention">Agent Intervention</option>
                <option value="human_escalation">Human Escalation</option>
                <option value="system_upgrade">System Upgrade</option>
              </select>
              <input
                name="description"
                type="text"
                placeholder="Describe the decision..."
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
              <textarea
                name="rationale"
                placeholder="Provide rationale..."
                className="w-full px-3 py-2 border rounded-lg"
                rows={3}
                required
              />
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="reversible"
                  value="true"
                  defaultChecked
                  className="rounded"
                />
                <label className="text-sm text-gray-700">
                  This decision is reversible
                </label>
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={proposing}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {proposing ? 'Proposing...' : 'Propose to Council'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDecisionForm(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}