/**
 * FeedbackLoop - Real-world performance monitoring and learning system
 * Collects data from deployed assets and feeds it back to agents for continuous improvement
 */

import { z } from 'zod'
import { db } from '@/lib/db'
import { memoryManager, MemoryType, MemoryPriority } from '@/lib/agents/memory/AgentMemory'
import { EventEmitter } from 'events'

/**
 * Types of feedback sources
 */
export enum FeedbackSource {
  WEBSITE_ANALYTICS = 'website_analytics',
  EMAIL_METRICS = 'email_metrics',
  USER_BEHAVIOR = 'user_behavior',
  CONVERSION_TRACKING = 'conversion_tracking',
  SOCIAL_ENGAGEMENT = 'social_engagement',
  ERROR_LOGS = 'error_logs',
  USER_FEEDBACK = 'user_feedback',
  REVENUE_METRICS = 'revenue_metrics',
}

/**
 * Feedback data point
 */
export interface FeedbackData {
  id: string
  projectId: string
  source: FeedbackSource
  metric: string
  value: number | string | boolean
  timestamp: Date
  context?: {
    agentId?: string
    outputId?: string
    deploymentId?: string
    campaignId?: string
    url?: string
  }
  metadata?: Record<string, any>
}

/**
 * Performance metric with analysis
 */
export interface PerformanceMetric {
  name: string
  currentValue: number
  previousValue?: number
  change?: number
  changePercent?: number
  trend: 'improving' | 'declining' | 'stable'
  significance: 'high' | 'medium' | 'low'
  recommendation?: string
}

/**
 * Learning outcome from feedback
 */
export interface LearningOutcome {
  agentId: string
  insight: string
  confidence: number
  actionableRecommendation: string
  expectedImprovement?: number
  appliedAt?: Date
}

/**
 * Feedback Loop System
 */
export class FeedbackLoop extends EventEmitter {
  private metricsBuffer: Map<string, FeedbackData[]> = new Map()
  private performanceBaselines: Map<string, number> = new Map()
  private isMonitoring: boolean = false
  private monitoringInterval?: NodeJS.Timeout

  /**
   * Start monitoring for a project
   */
  async startMonitoring(projectId: string): Promise<void> {
    if (this.isMonitoring) {
      console.log('[FeedbackLoop] Already monitoring')
      return
    }

    console.log(`[FeedbackLoop] Starting monitoring for project ${projectId}`)
    this.isMonitoring = true

    // Set up periodic data collection
    this.monitoringInterval = setInterval(async () => {
      await this.collectFeedback(projectId)
    }, 60000) // Collect every minute

    // Initial collection
    await this.collectFeedback(projectId)
  }

  /**
   * Stop monitoring
   */
  stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval)
      this.monitoringInterval = undefined
    }
    this.isMonitoring = false
    console.log('[FeedbackLoop] Monitoring stopped')
  }

  /**
   * Collect feedback from all sources
   */
  async collectFeedback(projectId: string): Promise<void> {
    console.log(`[FeedbackLoop] Collecting feedback for project ${projectId}`)

    // Get project details including deployments
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        outputs: {
          where: { type: 'CODE' },
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    })

    if (!project) return

    // Parse deployment info if available
    const deploymentInfo = project.metadata && typeof project.metadata === 'string'
      ? JSON.parse(project.metadata)
      : (project.metadata as any || {})

    // Collect website analytics (if deployed)
    if (deploymentInfo.deploymentUrl) {
      await this.collectWebsiteAnalytics(projectId, deploymentInfo.deploymentUrl)
    }

    // Collect email metrics
    await this.collectEmailMetrics(projectId)

    // Analyze collected data
    const analysis = await this.analyzePerformance(projectId)

    // Generate learning outcomes
    const learnings = await this.generateLearnings(projectId, analysis)

    // Apply learnings to agents
    await this.applyLearnings(projectId, learnings)

    // Emit feedback event
    this.emit('feedback', {
      projectId,
      metrics: analysis,
      learnings,
      timestamp: new Date()
    })
  }

  /**
   * Collect website analytics
   */
  private async collectWebsiteAnalytics(
    projectId: string,
    url: string
  ): Promise<void> {
    // In production, integrate with real analytics APIs (Google Analytics, Plausible, etc.)
    // For now, simulate metrics

    const mockMetrics = {
      pageViews: Math.floor(Math.random() * 1000) + 100,
      uniqueVisitors: Math.floor(Math.random() * 500) + 50,
      bounceRate: Math.random() * 0.7 + 0.2,
      avgTimeOnSite: Math.floor(Math.random() * 300) + 30,
      conversionRate: Math.random() * 0.1,
    }

    // Store metrics
    for (const [metric, value] of Object.entries(mockMetrics)) {
      await this.storeFeedback({
        id: `feedback_${Date.now()}_${metric}`,
        projectId,
        source: FeedbackSource.WEBSITE_ANALYTICS,
        metric,
        value,
        timestamp: new Date(),
        context: { url }
      })
    }

    console.log(`[FeedbackLoop] Website metrics collected for ${url}`)
  }

  /**
   * Collect email campaign metrics
   */
  private async collectEmailMetrics(projectId: string): Promise<void> {
    // In production, integrate with email service APIs (Resend, SendGrid, etc.)
    // For now, simulate metrics

    const mockMetrics = {
      emailsSent: Math.floor(Math.random() * 100) + 10,
      openRate: Math.random() * 0.4 + 0.1,
      clickRate: Math.random() * 0.2,
      unsubscribeRate: Math.random() * 0.05,
      bounceRate: Math.random() * 0.1,
    }

    // Store metrics
    for (const [metric, value] of Object.entries(mockMetrics)) {
      await this.storeFeedback({
        id: `feedback_${Date.now()}_${metric}`,
        projectId,
        source: FeedbackSource.EMAIL_METRICS,
        metric,
        value,
        timestamp: new Date()
      })
    }

    console.log('[FeedbackLoop] Email metrics collected')
  }

  /**
   * Store feedback data
   */
  private async storeFeedback(data: FeedbackData): Promise<void> {
    // Buffer in memory
    const key = `${data.projectId}_${data.source}`
    if (!this.metricsBuffer.has(key)) {
      this.metricsBuffer.set(key, [])
    }
    this.metricsBuffer.get(key)!.push(data)

    // Keep only last 100 data points per source
    const buffer = this.metricsBuffer.get(key)!
    if (buffer.length > 100) {
      this.metricsBuffer.set(key, buffer.slice(-100))
    }

    // Store in database for persistence
    try {
      await db.auditLogEntry.create({
        data: {
          projectId: data.projectId,
          agentName: data.context?.agentId || 'FeedbackLoop',
          action: 'METRIC_COLLECTED',
          type: 'info',
          details: JSON.stringify(data)
        }
      })
    } catch (error) {
      console.error('[FeedbackLoop] Failed to store feedback:', error)
    }
  }

  /**
   * Analyze performance metrics
   */
  async analyzePerformance(projectId: string): Promise<PerformanceMetric[]> {
    const metrics: PerformanceMetric[] = []

    // Analyze each feedback source
    for (const [key, data] of this.metricsBuffer.entries()) {
      if (!key.startsWith(projectId)) continue

      // Group by metric name
      const metricGroups = new Map<string, FeedbackData[]>()
      for (const point of data) {
        if (!metricGroups.has(point.metric)) {
          metricGroups.set(point.metric, [])
        }
        metricGroups.get(point.metric)!.push(point)
      }

      // Analyze each metric
      for (const [metricName, points] of metricGroups.entries()) {
        const analysis = this.analyzeMetric(metricName, points)
        if (analysis) {
          metrics.push(analysis)
        }
      }
    }

    return metrics
  }

  /**
   * Analyze a single metric
   */
  private analyzeMetric(name: string, data: FeedbackData[]): PerformanceMetric | null {
    if (data.length === 0) return null

    // Get numeric values only
    const numericData = data
      .filter(d => typeof d.value === 'number')
      .map(d => d.value as number)

    if (numericData.length === 0) return null

    // Calculate current and previous values
    const currentValue = numericData[numericData.length - 1]
    const previousValue = numericData.length > 1 ? numericData[numericData.length - 2] : undefined

    // Calculate change
    const change = previousValue !== undefined ? currentValue - previousValue : 0
    const changePercent = previousValue ? (change / previousValue) * 100 : 0

    // Determine trend
    let trend: 'improving' | 'declining' | 'stable'
    if (Math.abs(changePercent) < 5) {
      trend = 'stable'
    } else {
      // For some metrics, higher is better; for others, lower is better
      const higherIsBetter = !name.includes('bounce') && !name.includes('unsubscribe')
      trend = (change > 0 && higherIsBetter) || (change < 0 && !higherIsBetter)
        ? 'improving'
        : 'declining'
    }

    // Determine significance
    let significance: 'high' | 'medium' | 'low'
    if (Math.abs(changePercent) > 20) {
      significance = 'high'
    } else if (Math.abs(changePercent) > 10) {
      significance = 'medium'
    } else {
      significance = 'low'
    }

    // Generate recommendation
    const recommendation = this.generateRecommendation(name, trend, changePercent)

    return {
      name,
      currentValue,
      previousValue,
      change,
      changePercent,
      trend,
      significance,
      recommendation
    }
  }

  /**
   * Generate recommendation based on metric analysis
   */
  private generateRecommendation(
    metric: string,
    trend: string,
    changePercent: number
  ): string {
    if (metric.includes('conversion') && trend === 'declining') {
      return 'Consider A/B testing different CTAs or improving page load speed'
    }
    if (metric.includes('bounce') && trend === 'improving') {
      return 'Content quality improvements are working - continue this approach'
    }
    if (metric.includes('open') && trend === 'declining') {
      return 'Test different subject lines or sending times'
    }
    if (metric.includes('pageViews') && trend === 'improving') {
      return 'SEO and content strategy showing results'
    }
    if (Math.abs(changePercent) < 5) {
      return 'Metrics stable - consider experimenting with new strategies'
    }
    return 'Continue monitoring for patterns'
  }

  /**
   * Generate learning outcomes from analysis
   */
  private async generateLearnings(
    projectId: string,
    metrics: PerformanceMetric[]
  ): Promise<LearningOutcome[]> {
    const learnings: LearningOutcome[] = []

    // Group metrics by significance
    const significantMetrics = metrics.filter(m => m.significance === 'high')

    // Generate insights for each agent based on metrics
    if (significantMetrics.length > 0) {
      // Learning for Developer agent
      const websiteMetrics = significantMetrics.filter(m =>
        m.name.includes('pageViews') || m.name.includes('bounce') || m.name.includes('Time')
      )

      if (websiteMetrics.length > 0) {
        const improving = websiteMetrics.filter(m => m.trend === 'improving')
        const declining = websiteMetrics.filter(m => m.trend === 'declining')

        learnings.push({
          agentId: 'Developer',
          insight: improving.length > declining.length
            ? 'Current website design patterns are effective'
            : 'Website performance needs optimization',
          confidence: 0.7 + (Math.abs(websiteMetrics[0].changePercent || 0) / 100) * 0.3,
          actionableRecommendation: improving.length > declining.length
            ? 'Continue using current design patterns and technologies'
            : 'Consider implementing performance optimizations and UX improvements',
          expectedImprovement: 15
        })
      }

      // Learning for Marketer agent
      const emailMetrics = significantMetrics.filter(m =>
        m.name.includes('open') || m.name.includes('click') || m.name.includes('unsubscribe')
      )

      if (emailMetrics.length > 0) {
        const avgChange = emailMetrics.reduce((sum, m) => sum + (m.changePercent || 0), 0) / emailMetrics.length

        learnings.push({
          agentId: 'Marketer',
          insight: avgChange > 0
            ? 'Email campaigns are resonating with audience'
            : 'Email engagement needs improvement',
          confidence: 0.6 + Math.min(0.4, Math.abs(avgChange) / 50),
          actionableRecommendation: avgChange > 0
            ? 'Scale successful email patterns to more campaigns'
            : 'Test new subject lines, content formats, and sending times',
          expectedImprovement: 20
        })
      }

      // Learning for Manager agent
      const overallTrend = metrics.reduce((sum, m) =>
        sum + (m.trend === 'improving' ? 1 : m.trend === 'declining' ? -1 : 0), 0
      )

      learnings.push({
        agentId: 'Manager',
        insight: overallTrend > 0
          ? 'Overall strategy is working effectively'
          : 'Strategy needs adjustment based on performance data',
        confidence: 0.8,
        actionableRecommendation: overallTrend > 0
          ? 'Continue current strategic direction with minor optimizations'
          : 'Consider pivoting strategy based on underperforming metrics',
        expectedImprovement: 10
      })
    }

    return learnings
  }

  /**
   * Apply learnings to agent memory
   */
  private async applyLearnings(
    projectId: string,
    learnings: LearningOutcome[]
  ): Promise<void> {
    for (const learning of learnings) {
      const agentMemory = memoryManager.getAgentMemory(learning.agentId, projectId)

      // Store as semantic knowledge
      await agentMemory.store(
        MemoryType.SEMANTIC,
        {
          type: 'performance_insight',
          insight: learning.insight,
          recommendation: learning.actionableRecommendation,
          confidence: learning.confidence,
          timestamp: new Date().toISOString()
        },
        MemoryPriority.HIGH,
        {
          source: 'feedback_loop',
          confidence: learning.confidence
        }
      )

      // Store as procedural knowledge if confidence is high
      if (learning.confidence > 0.7) {
        await agentMemory.store(
          MemoryType.PROCEDURAL,
          {
            type: 'performance_optimization',
            action: learning.actionableRecommendation,
            expectedImprovement: learning.expectedImprovement,
            conditions: {
              metric_trend: 'current',
              confidence: learning.confidence
            }
          },
          MemoryPriority.MEDIUM,
          {
            source: 'learned_from_metrics',
            confidence: learning.confidence
          }
        )
      }

      // Mark as applied
      learning.appliedAt = new Date()

      console.log(`[FeedbackLoop] Applied learning to ${learning.agentId}: ${learning.insight}`)
    }
  }

  /**
   * Get current performance summary
   */
  async getPerformanceSummary(projectId: string): Promise<{
    metrics: PerformanceMetric[]
    learnings: LearningOutcome[]
    overallHealth: 'excellent' | 'good' | 'needs_attention' | 'poor'
    recommendations: string[]
  }> {
    const metrics = await this.analyzePerformance(projectId)
    const learnings = await this.generateLearnings(projectId, metrics)

    // Calculate overall health
    const improving = metrics.filter(m => m.trend === 'improving').length
    const declining = metrics.filter(m => m.trend === 'declining').length
    const total = metrics.length

    let overallHealth: 'excellent' | 'good' | 'needs_attention' | 'poor'
    if (total === 0) {
      overallHealth = 'needs_attention'
    } else if (improving / total > 0.7) {
      overallHealth = 'excellent'
    } else if (improving / total > 0.5) {
      overallHealth = 'good'
    } else if (improving / total > 0.3) {
      overallHealth = 'needs_attention'
    } else {
      overallHealth = 'poor'
    }

    // Generate top recommendations
    const recommendations = [
      ...metrics
        .filter(m => m.significance === 'high' && m.recommendation)
        .map(m => m.recommendation!),
      ...learnings
        .filter(l => l.confidence > 0.7)
        .map(l => l.actionableRecommendation)
    ].slice(0, 5)

    return {
      metrics,
      learnings,
      overallHealth,
      recommendations
    }
  }

  /**
   * Trigger immediate feedback collection
   */
  async triggerFeedback(
    projectId: string,
    source: FeedbackSource,
    data: Record<string, any>
  ): Promise<void> {
    console.log(`[FeedbackLoop] Immediate feedback triggered: ${source}`)

    // Store the feedback
    for (const [metric, value] of Object.entries(data)) {
      await this.storeFeedback({
        id: `feedback_${Date.now()}_${metric}`,
        projectId,
        source,
        metric,
        value,
        timestamp: new Date(),
        metadata: data
      })
    }

    // Analyze and apply learnings immediately
    const analysis = await this.analyzePerformance(projectId)
    const learnings = await this.generateLearnings(projectId, analysis)
    await this.applyLearnings(projectId, learnings)
  }

  /**
   * Set performance baseline for comparison
   */
  setBaseline(metric: string, value: number): void {
    this.performanceBaselines.set(metric, value)
    console.log(`[FeedbackLoop] Baseline set for ${metric}: ${value}`)
  }

  /**
   * Get performance improvement since baseline
   */
  getImprovement(metric: string, currentValue: number): number {
    const baseline = this.performanceBaselines.get(metric)
    if (!baseline) return 0

    const improvement = ((currentValue - baseline) / baseline) * 100
    return improvement
  }
}

/**
 * Singleton instance
 */
export const feedbackLoop = new FeedbackLoop()

/**
 * Feedback event types for type safety
 */
export interface FeedbackEvent {
  projectId: string
  metrics: PerformanceMetric[]
  learnings: LearningOutcome[]
  timestamp: Date
}