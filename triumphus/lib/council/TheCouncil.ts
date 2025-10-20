/**
 * The Council - Meta-governance system for autonomous business operations
 * Oversees all agents, allocates resources, makes strategic decisions
 */

import { EventEmitter } from 'events'
import { db } from '@/lib/db'
import { debateProtocol, DebateType } from '@/lib/debate/DebateProtocol'
import { feedbackLoop } from '@/lib/feedback/FeedbackLoop'
import { intelligentOrchestrator } from '@/lib/agents/IntelligentOrchestrator'
import { memoryManager, MemoryType, MemoryPriority } from '@/lib/agents/memory/AgentMemory'

/**
 * Council member roles
 */
export enum CouncilRole {
  CHAIRMAN = 'chairman',           // Overall leadership
  TREASURER = 'treasurer',         // Resource management
  STRATEGIST = 'strategist',       // Strategic planning
  RISK_OFFICER = 'risk_officer',   // Risk assessment
  QUALITY_LEAD = 'quality_lead',   // Quality assurance
  HUMAN_LIAISON = 'human_liaison', // Human interface
}

/**
 * Resource types managed by the Council
 */
export enum ResourceType {
  TOKENS = 'tokens',
  BUDGET = 'budget',
  TIME = 'time',
  COMPUTE = 'compute',
  API_CALLS = 'api_calls',
  DEPLOYMENTS = 'deployments',
}

/**
 * Strategic decision types
 */
export enum DecisionType {
  RESOURCE_ALLOCATION = 'resource_allocation',
  STRATEGIC_PIVOT = 'strategic_pivot',
  EMERGENCY_STOP = 'emergency_stop',
  QUALITY_OVERRIDE = 'quality_override',
  HUMAN_ESCALATION = 'human_escalation',
  SYSTEM_UPGRADE = 'system_upgrade',
  AGENT_INTERVENTION = 'agent_intervention',
}

/**
 * Council member
 */
export interface CouncilMember {
  id: string
  role: CouncilRole
  agentName?: string // Can be an agent or system
  authority: number  // 0-1, voting weight
  specializations: string[]
  activeProjects: string[]
}

/**
 * Resource allocation
 */
export interface ResourceAllocation {
  projectId: string
  allocations: Map<ResourceType, number>
  limits: Map<ResourceType, number>
  usage: Map<ResourceType, number>
  efficiency: number // 0-1
  lastUpdated: Date
}

/**
 * Strategic decision
 */
export interface StrategicDecision {
  id: string
  type: DecisionType
  projectId?: string
  description: string
  rationale: string
  proposedBy: CouncilRole
  votingResults?: Map<CouncilRole, boolean>
  approved: boolean
  implementedAt?: Date
  impact?: string
  reversible: boolean
}

/**
 * System health metrics
 */
export interface SystemHealth {
  overall: 'excellent' | 'good' | 'warning' | 'critical'
  metrics: {
    agentPerformance: number      // 0-1
    resourceUtilization: number   // 0-1
    taskCompletionRate: number    // 0-1
    errorRate: number              // 0-1
    learningRate: number          // 0-1
    consensusRate: number         // 0-1
  }
  alerts: SystemAlert[]
  recommendations: string[]
}

/**
 * System alert
 */
export interface SystemAlert {
  id: string
  severity: 'info' | 'warning' | 'error' | 'critical'
  source: string
  message: string
  timestamp: Date
  acknowledged: boolean
  resolvedAt?: Date
}

/**
 * Governance policy
 */
export interface GovernancePolicy {
  id: string
  name: string
  description: string
  rules: PolicyRule[]
  enforced: boolean
  priority: number
}

/**
 * Policy rule
 */
export interface PolicyRule {
  condition: string
  action: string
  threshold?: number
  automatic: boolean
}

/**
 * The Council - Supreme governance body
 */
export class TheCouncil extends EventEmitter {
  private members: Map<CouncilRole, CouncilMember> = new Map()
  private resourceAllocations: Map<string, ResourceAllocation> = new Map()
  private decisions: StrategicDecision[] = []
  private policies: GovernancePolicy[] = []
  private systemAlerts: SystemAlert[] = []
  private healthCheckInterval?: NodeJS.Timeout
  private isActive: boolean = false

  constructor() {
    super()
    this.initializeCouncil()
    this.setupDefaultPolicies()
  }

  /**
   * Initialize council members
   */
  private initializeCouncil(): void {
    // Chairman - Overall governance
    this.members.set(CouncilRole.CHAIRMAN, {
      id: 'council_chairman',
      role: CouncilRole.CHAIRMAN,
      agentName: 'Manager',
      authority: 0.3,
      specializations: ['strategy', 'leadership', 'coordination'],
      activeProjects: [],
    })

    // Treasurer - Resource management
    this.members.set(CouncilRole.TREASURER, {
      id: 'council_treasurer',
      role: CouncilRole.TREASURER,
      authority: 0.2,
      specializations: ['budget', 'tokens', 'resource optimization'],
      activeProjects: [],
    })

    // Strategist - Strategic planning
    this.members.set(CouncilRole.STRATEGIST, {
      id: 'council_strategist',
      role: CouncilRole.STRATEGIST,
      authority: 0.15,
      specializations: ['planning', 'market analysis', 'pivots'],
      activeProjects: [],
    })

    // Risk Officer - Risk assessment
    this.members.set(CouncilRole.RISK_OFFICER, {
      id: 'council_risk_officer',
      role: CouncilRole.RISK_OFFICER,
      authority: 0.15,
      specializations: ['risk', 'compliance', 'security'],
      activeProjects: [],
    })

    // Quality Lead - Quality assurance
    this.members.set(CouncilRole.QUALITY_LEAD, {
      id: 'council_quality_lead',
      role: CouncilRole.QUALITY_LEAD,
      agentName: 'Developer',
      authority: 0.1,
      specializations: ['quality', 'testing', 'standards'],
      activeProjects: [],
    })

    // Human Liaison - Human interface
    this.members.set(CouncilRole.HUMAN_LIAISON, {
      id: 'council_human_liaison',
      role: CouncilRole.HUMAN_LIAISON,
      authority: 0.1,
      specializations: ['communication', 'escalation', 'reporting'],
      activeProjects: [],
    })
  }

  /**
   * Setup default governance policies
   */
  private setupDefaultPolicies(): void {
    // Resource conservation policy
    this.policies.push({
      id: 'policy_resource_conservation',
      name: 'Resource Conservation',
      description: 'Prevent resource waste and overspending',
      rules: [
        {
          condition: 'token_usage > 80%',
          action: 'throttle_ai_calls',
          threshold: 0.8,
          automatic: true,
        },
        {
          condition: 'budget_usage > 90%',
          action: 'pause_deployments',
          threshold: 0.9,
          automatic: true,
        },
      ],
      enforced: true,
      priority: 1,
    })

    // Quality assurance policy
    this.policies.push({
      id: 'policy_quality_assurance',
      name: 'Quality Standards',
      description: 'Maintain high quality outputs',
      rules: [
        {
          condition: 'error_rate > 10%',
          action: 'trigger_quality_review',
          threshold: 0.1,
          automatic: true,
        },
        {
          condition: 'consensus_rate < 50%',
          action: 'escalate_to_human',
          threshold: 0.5,
          automatic: false,
        },
      ],
      enforced: true,
      priority: 2,
    })

    // Emergency response policy
    this.policies.push({
      id: 'policy_emergency_response',
      name: 'Emergency Response',
      description: 'Handle critical situations',
      rules: [
        {
          condition: 'critical_error',
          action: 'emergency_stop',
          automatic: true,
        },
        {
          condition: 'security_breach',
          action: 'lockdown_and_alert',
          automatic: true,
        },
      ],
      enforced: true,
      priority: 0, // Highest priority
    })
  }

  /**
   * Convene the Council for a project
   */
  async convene(projectId: string): Promise<void> {
    console.log(`[Council] Convening for project ${projectId}`)
    this.isActive = true

    // Add project to active members
    for (const member of this.members.values()) {
      if (!member.activeProjects.includes(projectId)) {
        member.activeProjects.push(projectId)
      }
    }

    // Initialize resource allocation
    this.initializeResourceAllocation(projectId)

    // Start health monitoring
    this.startHealthMonitoring(projectId)

    // Review current state
    await this.reviewProjectState(projectId)

    // Store in database
    await db.auditLogEntry.create({
      data: {
        projectId,
        agentName: 'TheCouncil',
        action: 'COUNCIL_CONVENED',
        type: 'info',
        details: JSON.stringify({
          members: Array.from(this.members.keys()),
          timestamp: new Date().toISOString(),
        }),
      },
    })

    this.emit('council:convened', { projectId })
  }

  /**
   * Initialize resource allocation for a project
   */
  private initializeResourceAllocation(projectId: string): void {
    const allocation: ResourceAllocation = {
      projectId,
      allocations: new Map([
        [ResourceType.TOKENS, 100000],      // 100k tokens
        [ResourceType.BUDGET, 100],          // $100
        [ResourceType.TIME, 24],             // 24 hours
        [ResourceType.COMPUTE, 1000],        // 1000 compute units
        [ResourceType.API_CALLS, 1000],      // 1000 API calls
        [ResourceType.DEPLOYMENTS, 5],       // 5 deployments
      ]),
      limits: new Map([
        [ResourceType.TOKENS, 100000],
        [ResourceType.BUDGET, 100],
        [ResourceType.TIME, 24],
        [ResourceType.COMPUTE, 1000],
        [ResourceType.API_CALLS, 1000],
        [ResourceType.DEPLOYMENTS, 5],
      ]),
      usage: new Map([
        [ResourceType.TOKENS, 0],
        [ResourceType.BUDGET, 0],
        [ResourceType.TIME, 0],
        [ResourceType.COMPUTE, 0],
        [ResourceType.API_CALLS, 0],
        [ResourceType.DEPLOYMENTS, 0],
      ]),
      efficiency: 1.0,
      lastUpdated: new Date(),
    }

    this.resourceAllocations.set(projectId, allocation)
    console.log(`[Council] Resource allocation initialized for project ${projectId}`)
  }

  /**
   * Start health monitoring
   */
  private startHealthMonitoring(projectId: string): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
    }

    // Check health every minute
    this.healthCheckInterval = setInterval(async () => {
      const health = await this.assessSystemHealth(projectId)

      // Check for policy violations
      await this.checkPolicies(projectId, health)

      // Emit health update
      this.emit('council:health', { projectId, health })

      // Take action on critical issues
      if (health.overall === 'critical') {
        await this.handleCriticalSituation(projectId, health)
      }
    }, 60000) // Every minute
  }

  /**
   * Review current project state
   */
  private async reviewProjectState(projectId: string): Promise<void> {
    // Get project details
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        tasks: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        agents: true,
      },
    })

    if (!project) return

    // Get performance summary
    const performance = await feedbackLoop.getPerformanceSummary(projectId)

    // Get debate history
    const debates = debateProtocol.getDebateHistory(projectId)

    // Analyze state
    const analysis = {
      progress: project.overallProgress || 0,
      phase: project.phase,
      activeAgents: project.agents.filter(a => a.status === 'WORKING').length,
      pendingTasks: project.tasks.filter(t => t.status === 'queued').length,
      performanceHealth: performance.overallHealth,
      consensusRate: debates.filter(d => d.consensus).length / (debates.length || 1),
    }

    // Make strategic recommendations
    const recommendations = this.generateStrategicRecommendations(analysis)

    // Store analysis
    await db.auditLogEntry.create({
      data: {
        projectId,
        agentName: 'TheCouncil',
        action: 'STATE_REVIEWED',
        type: 'info',
        details: JSON.stringify({
          analysis,
          recommendations,
        }),
      },
    })

    // If recommendations are critical, propose decisions
    for (const recommendation of recommendations) {
      if (recommendation.priority === 'high') {
        await this.proposeDecision({
          id: `decision_${Date.now()}`,
          type: DecisionType.STRATEGIC_PIVOT,
          projectId,
          description: recommendation.action,
          rationale: recommendation.reason,
          proposedBy: CouncilRole.STRATEGIST,
          approved: false,
          reversible: true,
        })
      }
    }
  }

  /**
   * Generate strategic recommendations
   */
  private generateStrategicRecommendations(analysis: any): any[] {
    const recommendations = []

    // Check progress
    if (analysis.progress < 30 && analysis.pendingTasks > 5) {
      recommendations.push({
        action: 'Increase agent parallelization',
        reason: 'Low progress with high task backlog',
        priority: 'high',
      })
    }

    // Check performance
    if (analysis.performanceHealth === 'poor') {
      recommendations.push({
        action: 'Initiate quality review and optimization',
        reason: 'Poor performance metrics detected',
        priority: 'high',
      })
    }

    // Check consensus
    if (analysis.consensusRate < 0.5) {
      recommendations.push({
        action: 'Review agent alignment and objectives',
        reason: 'Low consensus rate indicates misalignment',
        priority: 'medium',
      })
    }

    // Check resource efficiency
    if (analysis.activeAgents === 0 && analysis.pendingTasks > 0) {
      recommendations.push({
        action: 'Restart agent orchestration',
        reason: 'No active agents despite pending tasks',
        priority: 'critical',
      })
    }

    return recommendations
  }

  /**
   * Propose a strategic decision
   */
  async proposeDecision(decision: StrategicDecision): Promise<void> {
    console.log(`[Council] Proposing decision: ${decision.description}`)

    // Add to decisions list
    this.decisions.push(decision)

    // If critical, vote immediately
    if (decision.type === DecisionType.EMERGENCY_STOP) {
      await this.voteOnDecision(decision)
    } else {
      // Schedule vote
      setTimeout(() => this.voteOnDecision(decision), 5000) // Vote in 5 seconds
    }

    // Notify members
    this.emit('council:proposal', decision)
  }

  /**
   * Vote on a decision
   */
  private async voteOnDecision(decision: StrategicDecision): Promise<void> {
    const votes = new Map<CouncilRole, boolean>()
    let totalWeight = 0
    let approvalWeight = 0

    // Each member votes based on their role
    for (const [role, member] of this.members.entries()) {
      const vote = this.castVote(role, decision)
      votes.set(role, vote)

      totalWeight += member.authority
      if (vote) {
        approvalWeight += member.authority
      }
    }

    decision.votingResults = votes
    decision.approved = (approvalWeight / totalWeight) > 0.5

    if (decision.approved) {
      console.log(`[Council] Decision approved: ${decision.description}`)
      await this.implementDecision(decision)
    } else {
      console.log(`[Council] Decision rejected: ${decision.description}`)
    }

    // Store decision
    await db.auditLogEntry.create({
      data: {
        projectId: decision.projectId || 'system',
        agentName: 'TheCouncil',
        action: 'DECISION_VOTED',
        type: decision.approved ? 'info' : 'warning',
        details: JSON.stringify({
          decision: decision.description,
          approved: decision.approved,
          votes: Array.from(votes.entries()),
          approvalWeight: (approvalWeight / totalWeight * 100).toFixed(1) + '%',
        }),
      },
    })

    this.emit('council:decision', decision)
  }

  /**
   * Cast vote based on role
   */
  private castVote(role: CouncilRole, decision: StrategicDecision): boolean {
    // Role-based voting logic
    switch (role) {
      case CouncilRole.CHAIRMAN:
        // Chairman approves strategic decisions
        return decision.type === DecisionType.STRATEGIC_PIVOT ||
               decision.type === DecisionType.SYSTEM_UPGRADE

      case CouncilRole.TREASURER:
        // Treasurer is conservative about resource allocation
        return decision.type !== DecisionType.RESOURCE_ALLOCATION ||
               decision.description.includes('optimize') ||
               decision.description.includes('reduce')

      case CouncilRole.RISK_OFFICER:
        // Risk officer is cautious
        return decision.reversible ||
               decision.type === DecisionType.EMERGENCY_STOP

      case CouncilRole.QUALITY_LEAD:
        // Quality lead supports quality improvements
        return decision.type === DecisionType.QUALITY_OVERRIDE ||
               decision.description.includes('quality') ||
               decision.description.includes('review')

      case CouncilRole.STRATEGIST:
        // Strategist supports their own proposals
        return decision.proposedBy === CouncilRole.STRATEGIST ||
               decision.type === DecisionType.STRATEGIC_PIVOT

      case CouncilRole.HUMAN_LIAISON:
        // Human liaison supports human escalation
        return decision.type === DecisionType.HUMAN_ESCALATION

      default:
        return false
    }
  }

  /**
   * Implement an approved decision
   */
  private async implementDecision(decision: StrategicDecision): Promise<void> {
    decision.implementedAt = new Date()

    switch (decision.type) {
      case DecisionType.RESOURCE_ALLOCATION:
        await this.adjustResourceAllocation(decision)
        break

      case DecisionType.STRATEGIC_PIVOT:
        await this.executeStrategicPivot(decision)
        break

      case DecisionType.EMERGENCY_STOP:
        await this.executeEmergencyStop(decision)
        break

      case DecisionType.QUALITY_OVERRIDE:
        await this.executeQualityOverride(decision)
        break

      case DecisionType.HUMAN_ESCALATION:
        await this.escalateToHuman(decision)
        break

      case DecisionType.AGENT_INTERVENTION:
        await this.interveneInAgent(decision)
        break

      case DecisionType.SYSTEM_UPGRADE:
        await this.executeSystemUpgrade(decision)
        break
    }

    decision.impact = 'Decision implemented successfully'
    console.log(`[Council] Decision implemented: ${decision.description}`)
  }

  /**
   * Adjust resource allocation
   */
  private async adjustResourceAllocation(decision: StrategicDecision): Promise<void> {
    if (!decision.projectId) return

    const allocation = this.resourceAllocations.get(decision.projectId)
    if (!allocation) return

    // Adjust based on decision description
    if (decision.description.includes('increase')) {
      // Increase limits by 20%
      for (const [resource, limit] of allocation.limits.entries()) {
        allocation.limits.set(resource, limit * 1.2)
      }
    } else if (decision.description.includes('decrease') || decision.description.includes('reduce')) {
      // Decrease limits by 20%
      for (const [resource, limit] of allocation.limits.entries()) {
        allocation.limits.set(resource, limit * 0.8)
      }
    }

    allocation.lastUpdated = new Date()
    console.log(`[Council] Resource allocation adjusted for project ${decision.projectId}`)
  }

  /**
   * Execute strategic pivot
   */
  private async executeStrategicPivot(decision: StrategicDecision): Promise<void> {
    if (!decision.projectId) return

    // Trigger agent debate on new strategy
    await debateProtocol.initiateDebate(
      decision.projectId,
      DebateType.STRATEGY_REVIEW,
      `Strategic Pivot: ${decision.description}`,
      {
        councilDecision: decision,
        reason: decision.rationale,
      }
    )

    console.log(`[Council] Strategic pivot initiated: ${decision.description}`)
  }

  /**
   * Execute emergency stop
   */
  private async executeEmergencyStop(decision: StrategicDecision): Promise<void> {
    console.log(`[Council] EMERGENCY STOP: ${decision.rationale}`)

    // Stop all active processes
    if (decision.projectId) {
      // Stop specific project
      await intelligentOrchestrator.cleanup()
      feedbackLoop.stopMonitoring()

      // Create alert
      this.createAlert({
        id: `alert_${Date.now()}`,
        severity: 'critical',
        source: 'Council',
        message: `Emergency stop executed: ${decision.rationale}`,
        timestamp: new Date(),
        acknowledged: false,
      })
    }
  }

  /**
   * Execute quality override
   */
  private async executeQualityOverride(decision: StrategicDecision): Promise<void> {
    if (!decision.projectId) return

    // Request quality review from all agents
    await debateProtocol.initiateDebate(
      decision.projectId,
      DebateType.QUALITY_ASSESSMENT,
      'Council-mandated quality review',
      {
        councilDecision: decision,
        mandatoryReview: true,
      }
    )

    console.log(`[Council] Quality override executed for project ${decision.projectId}`)
  }

  /**
   * Escalate to human
   */
  private async escalateToHuman(decision: StrategicDecision): Promise<void> {
    // Create high-priority alert
    const alert = this.createAlert({
      id: `escalation_${Date.now()}`,
      severity: 'critical',
      source: 'Council',
      message: `Human intervention required: ${decision.description}`,
      timestamp: new Date(),
      acknowledged: false,
    })

    // Store escalation
    await db.message.create({
      data: {
        projectId: decision.projectId || 'system',
        senderId: 'council',
        senderName: 'The Council',
        senderRole: 'governance',
        content: `⚠️ HUMAN INTERVENTION REQUIRED\n\n${decision.description}\n\nRationale: ${decision.rationale}`,
        isIntervention: true,
      },
    })

    console.log(`[Council] Escalated to human: ${decision.description}`)
    this.emit('council:human_escalation', { decision, alert })
  }

  /**
   * Intervene in agent operations
   */
  private async interveneInAgent(decision: StrategicDecision): Promise<void> {
    if (!decision.projectId) return

    // Parse agent from description
    const agentMatch = decision.description.match(/agent:(\w+)/i)
    if (!agentMatch) return

    const agentName = agentMatch[1]

    // Store intervention in agent memory
    const memory = memoryManager.getAgentMemory(agentName, decision.projectId)
    await memory.store(
      MemoryType.SEMANTIC,
      {
        type: 'council_intervention',
        decision: decision.description,
        rationale: decision.rationale,
        mandatory: true,
      },
      MemoryPriority.CRITICAL,
      {
        source: 'council',
        confidence: 1.0,
      }
    )

    console.log(`[Council] Intervened in ${agentName} operations`)
  }

  /**
   * Execute system upgrade
   */
  private async executeSystemUpgrade(decision: StrategicDecision): Promise<void> {
    // Log upgrade decision
    await db.auditLogEntry.create({
      data: {
        projectId: 'system',
        agentName: 'TheCouncil',
        action: 'SYSTEM_UPGRADE',
        type: 'info',
        details: JSON.stringify({
          upgrade: decision.description,
          rationale: decision.rationale,
        }),
      },
    })

    console.log(`[Council] System upgrade approved: ${decision.description}`)
    this.emit('council:system_upgrade', decision)
  }

  /**
   * Assess system health
   */
  async assessSystemHealth(projectId: string): Promise<SystemHealth> {
    // Get various metrics
    const orchestratorStatus = await intelligentOrchestrator.getStatus(projectId)
    const feedbackSummary = await feedbackLoop.getPerformanceSummary(projectId)
    const debates = debateProtocol.getDebateHistory(projectId)
    const activeDebates = debateProtocol.getActiveSessions(projectId)

    // Calculate metrics
    const metrics = {
      agentPerformance: this.calculateAgentPerformance(feedbackSummary),
      resourceUtilization: this.calculateResourceUtilization(projectId),
      taskCompletionRate: orchestratorStatus.completed / (orchestratorStatus.completed + orchestratorStatus.failed + 1),
      errorRate: orchestratorStatus.failed / (orchestratorStatus.completed + orchestratorStatus.failed + 1),
      learningRate: feedbackSummary.learnings.length / (feedbackSummary.metrics.length + 1),
      consensusRate: debates.filter(d => d.consensus).length / (debates.length || 1),
    }

    // Determine overall health
    const avgHealth = Object.values(metrics).reduce((a, b) => a + b, 0) / Object.values(metrics).length
    let overall: SystemHealth['overall']

    if (avgHealth > 0.8) {
      overall = 'excellent'
    } else if (avgHealth > 0.6) {
      overall = 'good'
    } else if (avgHealth > 0.4) {
      overall = 'warning'
    } else {
      overall = 'critical'
    }

    // Generate recommendations
    const recommendations = []
    if (metrics.errorRate > 0.2) {
      recommendations.push('High error rate detected - review agent outputs')
    }
    if (metrics.resourceUtilization > 0.9) {
      recommendations.push('Resource utilization high - consider optimization')
    }
    if (metrics.consensusRate < 0.5) {
      recommendations.push('Low consensus - agents may need alignment')
    }

    return {
      overall,
      metrics,
      alerts: this.systemAlerts.filter(a => !a.resolvedAt),
      recommendations,
    }
  }

  /**
   * Calculate agent performance
   */
  private calculateAgentPerformance(summary: any): number {
    if (!summary.metrics || summary.metrics.length === 0) return 0.5

    const improving = summary.metrics.filter((m: any) => m.trend === 'improving').length
    const total = summary.metrics.length

    return improving / total
  }

  /**
   * Calculate resource utilization
   */
  private calculateResourceUtilization(projectId: string): number {
    const allocation = this.resourceAllocations.get(projectId)
    if (!allocation) return 0

    let totalUtilization = 0
    let count = 0

    for (const [resource, limit] of allocation.limits.entries()) {
      const usage = allocation.usage.get(resource) || 0
      if (limit > 0) {
        totalUtilization += usage / limit
        count++
      }
    }

    return count > 0 ? totalUtilization / count : 0
  }

  /**
   * Check policies for violations
   */
  private async checkPolicies(projectId: string, health: SystemHealth): Promise<void> {
    for (const policy of this.policies) {
      if (!policy.enforced) continue

      for (const rule of policy.rules) {
        const violated = this.evaluatePolicyRule(rule, health, projectId)

        if (violated && rule.automatic) {
          await this.executePolicyAction(rule.action, projectId, policy)
        } else if (violated) {
          // Create alert for manual action
          this.createAlert({
            id: `policy_${Date.now()}`,
            severity: 'warning',
            source: 'Policy Engine',
            message: `Policy violation: ${policy.name} - ${rule.condition}`,
            timestamp: new Date(),
            acknowledged: false,
          })
        }
      }
    }
  }

  /**
   * Evaluate policy rule
   */
  private evaluatePolicyRule(rule: PolicyRule, health: SystemHealth, projectId: string): boolean {
    // Parse condition and evaluate
    if (rule.condition.includes('error_rate')) {
      return health.metrics.errorRate > (rule.threshold || 0.1)
    }
    if (rule.condition.includes('consensus_rate')) {
      return health.metrics.consensusRate < (rule.threshold || 0.5)
    }
    if (rule.condition.includes('token_usage')) {
      const allocation = this.resourceAllocations.get(projectId)
      if (allocation) {
        const usage = allocation.usage.get(ResourceType.TOKENS) || 0
        const limit = allocation.limits.get(ResourceType.TOKENS) || 1
        return (usage / limit) > (rule.threshold || 0.8)
      }
    }
    if (rule.condition === 'critical_error') {
      return health.overall === 'critical'
    }

    return false
  }

  /**
   * Execute policy action
   */
  private async executePolicyAction(action: string, projectId: string, policy: GovernancePolicy): Promise<void> {
    console.log(`[Council] Executing policy action: ${action} (${policy.name})`)

    switch (action) {
      case 'throttle_ai_calls':
        // Reduce AI call frequency
        await this.proposeDecision({
          id: `policy_${Date.now()}`,
          type: DecisionType.RESOURCE_ALLOCATION,
          projectId,
          description: 'Throttle AI calls to conserve tokens',
          rationale: `Policy ${policy.name} triggered: token usage exceeded threshold`,
          proposedBy: CouncilRole.TREASURER,
          approved: true, // Auto-approved by policy
          reversible: true,
        })
        break

      case 'trigger_quality_review':
        await this.proposeDecision({
          id: `policy_${Date.now()}`,
          type: DecisionType.QUALITY_OVERRIDE,
          projectId,
          description: 'Mandatory quality review due to high error rate',
          rationale: `Policy ${policy.name} triggered: error rate exceeded threshold`,
          proposedBy: CouncilRole.QUALITY_LEAD,
          approved: true,
          reversible: false,
        })
        break

      case 'emergency_stop':
        await this.proposeDecision({
          id: `policy_${Date.now()}`,
          type: DecisionType.EMERGENCY_STOP,
          projectId,
          description: 'Emergency stop due to critical system state',
          rationale: `Policy ${policy.name} triggered: critical error detected`,
          proposedBy: CouncilRole.RISK_OFFICER,
          approved: true,
          reversible: false,
        })
        break

      case 'escalate_to_human':
        await this.proposeDecision({
          id: `policy_${Date.now()}`,
          type: DecisionType.HUMAN_ESCALATION,
          projectId,
          description: 'Human intervention required',
          rationale: `Policy ${policy.name} triggered: ${action}`,
          proposedBy: CouncilRole.HUMAN_LIAISON,
          approved: true,
          reversible: false,
        })
        break
    }
  }

  /**
   * Handle critical situation
   */
  private async handleCriticalSituation(projectId: string, health: SystemHealth): Promise<void> {
    console.log(`[Council] CRITICAL SITUATION for project ${projectId}`)

    // Create critical alert
    const alert = this.createAlert({
      id: `critical_${Date.now()}`,
      severity: 'critical',
      source: 'Council',
      message: `Critical system state detected: ${health.recommendations.join(', ')}`,
      timestamp: new Date(),
      acknowledged: false,
    })

    // Propose emergency measures
    await this.proposeDecision({
      id: `critical_${Date.now()}`,
      type: DecisionType.EMERGENCY_STOP,
      projectId,
      description: 'Emergency measures due to critical system state',
      rationale: `System health critical: ${JSON.stringify(health.metrics)}`,
      proposedBy: CouncilRole.RISK_OFFICER,
      approved: false,
      reversible: true,
    })

    this.emit('council:critical', { projectId, health, alert })
  }

  /**
   * Create system alert
   */
  private createAlert(alert: SystemAlert): SystemAlert {
    this.systemAlerts.push(alert)

    // Keep only last 100 alerts
    if (this.systemAlerts.length > 100) {
      this.systemAlerts = this.systemAlerts.slice(-100)
    }

    this.emit('council:alert', alert)
    return alert
  }

  /**
   * Acknowledge an alert
   */
  acknowledgeAlert(alertId: string): void {
    const alert = this.systemAlerts.find(a => a.id === alertId)
    if (alert) {
      alert.acknowledged = true
      alert.resolvedAt = new Date()
    }
  }

  /**
   * Allocate resources to a project
   */
  async allocateResources(
    projectId: string,
    resource: ResourceType,
    amount: number
  ): Promise<boolean> {
    const allocation = this.resourceAllocations.get(projectId)
    if (!allocation) return false

    const currentUsage = allocation.usage.get(resource) || 0
    const limit = allocation.limits.get(resource) || 0

    if (currentUsage + amount > limit) {
      // Request approval for exceeding limit
      await this.proposeDecision({
        id: `resource_${Date.now()}`,
        type: DecisionType.RESOURCE_ALLOCATION,
        projectId,
        description: `Increase ${resource} limit by ${amount}`,
        rationale: 'Current limit insufficient for operation',
        proposedBy: CouncilRole.TREASURER,
        approved: false,
        reversible: true,
      })
      return false
    }

    // Update usage
    allocation.usage.set(resource, currentUsage + amount)
    allocation.lastUpdated = new Date()

    // Calculate efficiency
    let totalEfficiency = 0
    let count = 0
    for (const [res, lim] of allocation.limits.entries()) {
      const use = allocation.usage.get(res) || 0
      if (lim > 0) {
        totalEfficiency += Math.min(1, use / lim)
        count++
      }
    }
    allocation.efficiency = count > 0 ? totalEfficiency / count : 0

    return true
  }

  /**
   * Get resource allocation for a project
   */
  getResourceAllocation(projectId: string): ResourceAllocation | undefined {
    return this.resourceAllocations.get(projectId)
  }

  /**
   * Get system health
   */
  async getSystemHealth(projectId: string): Promise<SystemHealth> {
    return this.assessSystemHealth(projectId)
  }

  /**
   * Get council decisions
   */
  getDecisions(projectId?: string): StrategicDecision[] {
    if (projectId) {
      return this.decisions.filter(d => d.projectId === projectId)
    }
    return this.decisions
  }

  /**
   * Get active alerts
   */
  getAlerts(acknowledged: boolean = false): SystemAlert[] {
    return this.systemAlerts.filter(a =>
      acknowledged ? a.acknowledged : !a.acknowledged
    )
  }

  /**
   * Get governance policies
   */
  getPolicies(): GovernancePolicy[] {
    return this.policies
  }

  /**
   * Update policy
   */
  updatePolicy(policyId: string, updates: Partial<GovernancePolicy>): void {
    const policy = this.policies.find(p => p.id === policyId)
    if (policy) {
      Object.assign(policy, updates)
      console.log(`[Council] Policy updated: ${policy.name}`)
    }
  }

  /**
   * Adjourn the Council
   */
  async adjourn(projectId: string): Promise<void> {
    console.log(`[Council] Adjourning for project ${projectId}`)

    // Remove project from active members
    for (const member of this.members.values()) {
      const index = member.activeProjects.indexOf(projectId)
      if (index > -1) {
        member.activeProjects.splice(index, 1)
      }
    }

    // Stop health monitoring if no active projects
    const hasActiveProjects = Array.from(this.members.values())
      .some(m => m.activeProjects.length > 0)

    if (!hasActiveProjects && this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
      this.healthCheckInterval = undefined
      this.isActive = false
    }

    // Store final summary
    const allocation = this.resourceAllocations.get(projectId)
    const projectDecisions = this.decisions.filter(d => d.projectId === projectId)

    await db.auditLogEntry.create({
      data: {
        projectId,
        agentName: 'TheCouncil',
        action: 'COUNCIL_ADJOURNED',
        type: 'info',
        details: JSON.stringify({
          resourceEfficiency: allocation?.efficiency || 0,
          decisionsM

: projectDecisions.length,
          approvedDecisions: projectDecisions.filter(d => d.approved).length,
          timestamp: new Date().toISOString(),
        }),
      },
    })

    this.emit('council:adjourned', { projectId })
  }
}

/**
 * Singleton instance
 */
export const theCouncil = new TheCouncil()

/**
 * Council event types for type safety
 */
export interface CouncilEvent {
  projectId?: string
  health?: SystemHealth
  decision?: StrategicDecision
  alert?: SystemAlert
}