/**
 * DebateProtocol - Agent collaboration and consensus system
 * Enables agents to discuss, challenge, and improve each other's decisions
 */

import { EventEmitter } from 'events'
import { db } from '@/lib/db'
import { memoryManager, MemoryType, MemoryPriority } from '@/lib/agents/memory/AgentMemory'
import { BaseAgent } from '@/lib/agents/BaseAgent'

/**
 * Debate topic types
 */
export enum DebateType {
  STRATEGY_REVIEW = 'strategy_review',
  DESIGN_DECISION = 'design_decision',
  MARKETING_APPROACH = 'marketing_approach',
  RESOURCE_ALLOCATION = 'resource_allocation',
  QUALITY_ASSESSMENT = 'quality_assessment',
  RISK_EVALUATION = 'risk_evaluation',
  FEATURE_PRIORITY = 'feature_priority',
}

/**
 * Agent stance in a debate
 */
export enum Stance {
  STRONGLY_SUPPORT = 'strongly_support',
  SUPPORT = 'support',
  NEUTRAL = 'neutral',
  OPPOSE = 'oppose',
  STRONGLY_OPPOSE = 'strongly_oppose',
}

/**
 * Debate participant
 */
export interface DebateParticipant {
  agentName: string
  role: string
  expertise: string[]
  credibilityScore: number // 0-1, based on past performance
}

/**
 * Argument in a debate
 */
export interface Argument {
  id: string
  agentName: string
  timestamp: Date
  stance: Stance
  claim: string
  evidence: string[]
  confidence: number // 0-1
  rebuttals?: string[] // IDs of arguments this rebuts
  supportedBy?: string[] // IDs of arguments that support this
}

/**
 * Debate session
 */
export interface DebateSession {
  id: string
  projectId: string
  type: DebateType
  topic: string
  context: any
  participants: DebateParticipant[]
  arguments: Argument[]
  status: 'open' | 'deliberating' | 'voting' | 'concluded'
  startedAt: Date
  concludedAt?: Date
  outcome?: DebateOutcome
}

/**
 * Debate outcome
 */
export interface DebateOutcome {
  decision: string
  confidence: number
  consensus: boolean
  votingResults?: Map<string, Stance>
  minorityOpinions?: string[]
  actionItems: string[]
  lessonsLearned: string[]
}

/**
 * Consensus rules
 */
export interface ConsensusRules {
  minimumParticipants: number
  unanimityRequired: boolean
  superMajorityThreshold: number // 0.66 for 2/3 majority
  allowAbstention: boolean
  maxDebateRounds: number
  timeoutMinutes: number
}

/**
 * Agent Debate Protocol System
 */
export class DebateProtocol extends EventEmitter {
  private activeSessions: Map<string, DebateSession> = new Map()
  private consensusRules: ConsensusRules
  private debateHistory: Map<string, DebateOutcome[]> = new Map()

  constructor() {
    super()

    // Default consensus rules
    this.consensusRules = {
      minimumParticipants: 2,
      unanimityRequired: false,
      superMajorityThreshold: 0.66,
      allowAbstention: true,
      maxDebateRounds: 5,
      timeoutMinutes: 30,
    }
  }

  /**
   * Initiate a debate session
   */
  async initiateDebate(
    projectId: string,
    type: DebateType,
    topic: string,
    context: any,
    requiredParticipants?: string[]
  ): Promise<DebateSession> {
    console.log(`[DebateProtocol] Initiating debate: ${topic}`)

    const sessionId = `debate_${Date.now()}_${type}`

    // Get participant agents
    const participants = await this.selectParticipants(
      projectId,
      type,
      requiredParticipants
    )

    // Create debate session
    const session: DebateSession = {
      id: sessionId,
      projectId,
      type,
      topic,
      context,
      participants,
      arguments: [],
      status: 'open',
      startedAt: new Date(),
    }

    this.activeSessions.set(sessionId, session)

    // Notify participants
    await this.notifyParticipants(session)

    // Store in database
    await db.auditLogEntry.create({
      data: {
        projectId,
        agentName: 'DebateProtocol',
        action: 'DEBATE_INITIATED',
        type: 'info',
        details: JSON.stringify({
          sessionId,
          topic,
          type,
          participants: participants.map(p => p.agentName),
        }),
      },
    })

    // Emit event
    this.emit('debate:initiated', session)

    // Start collecting initial positions
    await this.collectInitialPositions(session)

    return session
  }

  /**
   * Select appropriate participants for a debate
   */
  private async selectParticipants(
    projectId: string,
    type: DebateType,
    required?: string[]
  ): Promise<DebateParticipant[]> {
    const participants: DebateParticipant[] = []

    // Define expertise requirements for each debate type
    const expertiseMap: Record<DebateType, string[]> = {
      [DebateType.STRATEGY_REVIEW]: ['Manager', 'Marketer'],
      [DebateType.DESIGN_DECISION]: ['Developer', 'Manager'],
      [DebateType.MARKETING_APPROACH]: ['Marketer', 'Manager'],
      [DebateType.RESOURCE_ALLOCATION]: ['Manager'],
      [DebateType.QUALITY_ASSESSMENT]: ['Developer', 'Manager'],
      [DebateType.RISK_EVALUATION]: ['Manager', 'Developer'],
      [DebateType.FEATURE_PRIORITY]: ['Manager', 'Developer', 'Marketer'],
    }

    const relevantAgents = expertiseMap[type] || ['Manager']
    const agentsToInclude = required
      ? [...new Set([...relevantAgents, ...required])]
      : relevantAgents

    // Get agent performance scores from memory
    for (const agentName of agentsToInclude) {
      const memory = memoryManager.getAgentMemory(agentName, projectId)
      const performanceHistory = await memory.search(
        { type: 'performance' },
        MemoryType.SEMANTIC,
        5
      )

      // Calculate credibility based on past performance
      const credibility = this.calculateCredibility(performanceHistory)

      participants.push({
        agentName,
        role: this.getAgentRole(agentName),
        expertise: this.getAgentExpertise(agentName),
        credibilityScore: credibility,
      })
    }

    return participants
  }

  /**
   * Collect initial positions from participants
   */
  private async collectInitialPositions(session: DebateSession): Promise<void> {
    console.log(`[DebateProtocol] Collecting initial positions for ${session.topic}`)

    session.status = 'deliberating'

    for (const participant of session.participants) {
      const position = await this.getAgentPosition(
        participant.agentName,
        session
      )

      if (position) {
        session.arguments.push(position)
      }
    }

    // After collecting positions, start deliberation rounds
    await this.runDeliberationRounds(session)
  }

  /**
   * Get an agent's position on a topic
   */
  private async getAgentPosition(
    agentName: string,
    session: DebateSession
  ): Promise<Argument> {
    // Retrieve agent's memory for context
    const memory = memoryManager.getAgentMemory(agentName, session.projectId)
    const relevantMemories = await memory.recall(session.topic, 3)

    // Formulate position based on role and context
    const position = await this.formulatePosition(
      agentName,
      session,
      relevantMemories
    )

    return {
      id: `arg_${Date.now()}_${agentName}`,
      agentName,
      timestamp: new Date(),
      stance: position.stance,
      claim: position.claim,
      evidence: position.evidence,
      confidence: position.confidence,
    }
  }

  /**
   * Formulate an agent's position
   */
  private async formulatePosition(
    agentName: string,
    session: DebateSession,
    memories: any[]
  ): Promise<{
    stance: Stance,
    claim: string,
    evidence: string[],
    confidence: number
  }> {
    // Role-based position formulation
    const rolePositions: Record<string, any> = {
      Manager: {
        focus: 'business value, feasibility, strategic alignment',
        concerns: ['ROI', 'timeline', 'resources', 'market fit'],
      },
      Developer: {
        focus: 'technical feasibility, scalability, maintainability',
        concerns: ['complexity', 'performance', 'security', 'debt'],
      },
      Marketer: {
        focus: 'market appeal, user experience, competitive advantage',
        concerns: ['differentiation', 'messaging', 'channels', 'conversion'],
      },
    }

    const agentFocus = rolePositions[agentName] || rolePositions.Manager

    // Analyze context against agent's concerns
    let supportScore = 0
    let opposeScore = 0
    const evidence: string[] = []

    // Check each concern
    for (const concern of agentFocus.concerns) {
      const contextString = JSON.stringify(session.context).toLowerCase()
      if (contextString.includes(concern.toLowerCase())) {
        supportScore++
        evidence.push(`Addresses ${concern}`)
      }
    }

    // Check memories for similar successes/failures
    for (const memory of memories) {
      if (memory.memory.content.success) {
        supportScore++
        evidence.push('Similar approach succeeded previously')
      } else if (memory.memory.content.failure) {
        opposeScore++
        evidence.push('Similar approach failed previously')
      }
    }

    // Determine stance based on scores
    const netScore = supportScore - opposeScore
    let stance: Stance
    let confidence: number

    if (netScore >= 3) {
      stance = Stance.STRONGLY_SUPPORT
      confidence = 0.9
    } else if (netScore >= 1) {
      stance = Stance.SUPPORT
      confidence = 0.7
    } else if (netScore === 0) {
      stance = Stance.NEUTRAL
      confidence = 0.5
    } else if (netScore >= -2) {
      stance = Stance.OPPOSE
      confidence = 0.6
    } else {
      stance = Stance.STRONGLY_OPPOSE
      confidence = 0.8
    }

    // Generate claim based on stance and focus
    const claim = this.generateClaim(agentName, stance, session.topic, agentFocus.focus)

    return { stance, claim, evidence, confidence }
  }

  /**
   * Run deliberation rounds
   */
  private async runDeliberationRounds(session: DebateSession): Promise<void> {
    console.log(`[DebateProtocol] Running deliberation rounds for ${session.topic}`)

    let rounds = 0
    let consensusReached = false

    while (rounds < this.consensusRules.maxDebateRounds && !consensusReached) {
      rounds++
      console.log(`[DebateProtocol] Deliberation round ${rounds}`)

      // Each agent reviews others' arguments and may rebut or support
      for (const participant of session.participants) {
        const newArguments = await this.reviewAndRespond(
          participant,
          session
        )
        session.arguments.push(...newArguments)
      }

      // Check for consensus
      consensusReached = this.checkConsensus(session)

      // Emit progress event
      this.emit('debate:round', {
        session,
        round: rounds,
        consensusReached,
      })
    }

    // Move to voting if no consensus
    if (!consensusReached) {
      await this.conductVoting(session)
    } else {
      await this.concludeDebate(session, true)
    }
  }

  /**
   * Review arguments and respond
   */
  private async reviewAndRespond(
    participant: DebateParticipant,
    session: DebateSession
  ): Promise<Argument[]> {
    const newArguments: Argument[] = []
    const recentArguments = session.arguments.filter(
      arg => arg.agentName !== participant.agentName
    ).slice(-3) // Review last 3 arguments from others

    for (const arg of recentArguments) {
      // Decide whether to rebut or support based on stance alignment
      const response = this.evaluateArgument(participant, arg, session)

      if (response.shouldRespond) {
        const newArg: Argument = {
          id: `arg_${Date.now()}_${participant.agentName}_r${newArguments.length}`,
          agentName: participant.agentName,
          timestamp: new Date(),
          stance: response.stance,
          claim: response.claim,
          evidence: response.evidence,
          confidence: response.confidence,
        }

        if (response.type === 'rebuttal') {
          newArg.rebuttals = [arg.id]
        } else if (response.type === 'support') {
          newArg.supportedBy = [arg.id]
        }

        newArguments.push(newArg)
      }
    }

    return newArguments
  }

  /**
   * Evaluate an argument and decide on response
   */
  private evaluateArgument(
    participant: DebateParticipant,
    argument: Argument,
    session: DebateSession
  ): any {
    // Get participant's current position
    const ownPosition = session.arguments.find(
      arg => arg.agentName === participant.agentName
    )

    if (!ownPosition) {
      return { shouldRespond: false }
    }

    // Check stance alignment
    const stanceValues = {
      [Stance.STRONGLY_SUPPORT]: 2,
      [Stance.SUPPORT]: 1,
      [Stance.NEUTRAL]: 0,
      [Stance.OPPOSE]: -1,
      [Stance.STRONGLY_OPPOSE]: -2,
    }

    const ownValue = stanceValues[ownPosition.stance]
    const argValue = stanceValues[argument.stance]
    const difference = Math.abs(ownValue - argValue)

    // Respond if positions differ significantly
    if (difference >= 2) {
      // Strong disagreement - rebut
      return {
        shouldRespond: true,
        type: 'rebuttal',
        stance: ownPosition.stance,
        claim: `I disagree with ${argument.agentName}'s position. ${this.generateRebuttal(participant, argument)}`,
        evidence: [`Based on ${participant.expertise.join(', ')} expertise`],
        confidence: Math.min(0.9, participant.credibilityScore + 0.1),
      }
    } else if (difference === 0 && ownValue !== 0) {
      // Agreement - support
      return {
        shouldRespond: Math.random() > 0.5, // 50% chance to voice support
        type: 'support',
        stance: ownPosition.stance,
        claim: `I agree with ${argument.agentName}. ${this.generateSupport(participant, argument)}`,
        evidence: [`Aligns with ${participant.role} priorities`],
        confidence: argument.confidence * 0.9,
      }
    }

    return { shouldRespond: false }
  }

  /**
   * Check if consensus has been reached
   */
  private checkConsensus(session: DebateSession): boolean {
    // Get latest position from each participant
    const latestPositions = new Map<string, Stance>()

    for (const arg of session.arguments.reverse()) {
      if (!latestPositions.has(arg.agentName)) {
        latestPositions.set(arg.agentName, arg.stance)
      }
    }

    // Convert to values for analysis
    const stances = Array.from(latestPositions.values())
    const stanceValues = stances.map(s => ({
      [Stance.STRONGLY_SUPPORT]: 2,
      [Stance.SUPPORT]: 1,
      [Stance.NEUTRAL]: 0,
      [Stance.OPPOSE]: -1,
      [Stance.STRONGLY_OPPOSE]: -2,
    }[s]))

    // Check for unanimity (if required)
    if (this.consensusRules.unanimityRequired) {
      const firstValue = stanceValues[0]
      return stanceValues.every(v => v === firstValue)
    }

    // Check for super-majority
    const supportCount = stanceValues.filter(v => v! > 0).length
    const opposeCount = stanceValues.filter(v => v! < 0).length
    const totalNonNeutral = supportCount + opposeCount

    if (totalNonNeutral === 0) return false

    const supportRatio = supportCount / totalNonNeutral
    return supportRatio >= this.consensusRules.superMajorityThreshold ||
           supportRatio <= (1 - this.consensusRules.superMajorityThreshold)
  }

  /**
   * Conduct formal voting
   */
  private async conductVoting(session: DebateSession): Promise<void> {
    console.log(`[DebateProtocol] Conducting formal vote for ${session.topic}`)
    session.status = 'voting'

    const votes = new Map<string, Stance>()

    // Each participant casts a final vote
    for (const participant of session.participants) {
      // Get their final position
      const finalArg = session.arguments
        .filter(arg => arg.agentName === participant.agentName)
        .pop()

      if (finalArg) {
        votes.set(participant.agentName, finalArg.stance)
      } else if (this.consensusRules.allowAbstention) {
        votes.set(participant.agentName, Stance.NEUTRAL)
      }
    }

    // Determine outcome based on votes
    const decision = this.determineVotingOutcome(votes, session)

    // Store voting results
    session.outcome = {
      decision: decision.decision,
      confidence: decision.confidence,
      consensus: false,
      votingResults: votes,
      minorityOpinions: decision.minorityOpinions,
      actionItems: this.generateActionItems(session, decision),
      lessonsLearned: this.extractLessons(session),
    }

    await this.concludeDebate(session, false)
  }

  /**
   * Determine outcome from voting
   */
  private determineVotingOutcome(
    votes: Map<string, Stance>,
    session: DebateSession
  ): any {
    const stanceValues = Array.from(votes.values()).map(s => ({
      [Stance.STRONGLY_SUPPORT]: 2,
      [Stance.SUPPORT]: 1,
      [Stance.NEUTRAL]: 0,
      [Stance.OPPOSE]: -1,
      [Stance.STRONGLY_OPPOSE]: -2,
    }[s]))

    const avgValue = stanceValues.reduce((a, b) => a + b!, 0) / stanceValues.length

    let decision: string
    let confidence: number

    if (avgValue > 0.5) {
      decision = `Approved: ${session.topic}`
      confidence = Math.min(0.9, avgValue / 2)
    } else if (avgValue < -0.5) {
      decision = `Rejected: ${session.topic}`
      confidence = Math.min(0.9, Math.abs(avgValue) / 2)
    } else {
      decision = `Deferred for more information: ${session.topic}`
      confidence = 0.3
    }

    // Collect minority opinions
    const minorityOpinions: string[] = []
    const majority = avgValue > 0 ? 'support' : 'oppose'

    for (const [agent, stance] of votes.entries()) {
      const stanceType = stance.includes('support') ? 'support' :
                        stance.includes('oppose') ? 'oppose' : 'neutral'
      if (stanceType !== majority && stanceType !== 'neutral') {
        const arg = session.arguments.find(a =>
          a.agentName === agent && a.stance === stance
        )
        if (arg) {
          minorityOpinions.push(`${agent}: ${arg.claim}`)
        }
      }
    }

    return { decision, confidence, minorityOpinions }
  }

  /**
   * Conclude a debate session
   */
  private async concludeDebate(
    session: DebateSession,
    consensusReached: boolean
  ): Promise<void> {
    console.log(`[DebateProtocol] Concluding debate: ${session.topic}`)

    session.status = 'concluded'
    session.concludedAt = new Date()

    if (consensusReached && !session.outcome) {
      // Generate consensus outcome
      const finalStances = new Map<string, Stance>()
      for (const participant of session.participants) {
        const finalArg = session.arguments
          .filter(arg => arg.agentName === participant.agentName)
          .pop()
        if (finalArg) {
          finalStances.set(participant.agentName, finalArg.stance)
        }
      }

      session.outcome = {
        decision: `Consensus reached: ${session.topic}`,
        confidence: 0.95,
        consensus: true,
        votingResults: finalStances,
        actionItems: this.generateActionItems(session, { decision: session.topic }),
        lessonsLearned: this.extractLessons(session),
      }
    }

    // Store outcome in agent memories
    for (const participant of session.participants) {
      const memory = memoryManager.getAgentMemory(participant.agentName, session.projectId)
      await memory.store(
        MemoryType.SEMANTIC,
        {
          type: 'debate_outcome',
          topic: session.topic,
          outcome: session.outcome,
          myPosition: session.arguments.find(a => a.agentName === participant.agentName)?.stance,
          consensus: consensusReached,
        },
        MemoryPriority.HIGH,
        {
          source: 'debate_protocol',
          confidence: session.outcome?.confidence || 0.5,
        }
      )
    }

    // Store in debate history
    if (!this.debateHistory.has(session.projectId)) {
      this.debateHistory.set(session.projectId, [])
    }
    this.debateHistory.get(session.projectId)!.push(session.outcome!)

    // Store in database
    await db.auditLogEntry.create({
      data: {
        projectId: session.projectId,
        agentName: 'DebateProtocol',
        action: 'DEBATE_CONCLUDED',
        type: 'info',
        details: JSON.stringify({
          sessionId: session.id,
          topic: session.topic,
          consensus: consensusReached,
          outcome: session.outcome,
          duration: session.concludedAt.getTime() - session.startedAt.getTime(),
          totalArguments: session.arguments.length,
        }),
      },
    })

    // Emit conclusion event
    this.emit('debate:concluded', session)

    // Clean up
    this.activeSessions.delete(session.id)
  }

  /**
   * Generate action items from debate outcome
   */
  private generateActionItems(session: DebateSession, decision: any): string[] {
    const items: string[] = []

    // Based on debate type, generate specific actions
    switch (session.type) {
      case DebateType.STRATEGY_REVIEW:
        items.push('Update project strategy document')
        items.push('Communicate changes to all agents')
        break
      case DebateType.DESIGN_DECISION:
        items.push('Implement agreed design approach')
        items.push('Update technical documentation')
        break
      case DebateType.MARKETING_APPROACH:
        items.push('Execute marketing campaign with agreed approach')
        items.push('Set up performance tracking')
        break
      case DebateType.RESOURCE_ALLOCATION:
        items.push('Redistribute resources as agreed')
        items.push('Monitor resource utilization')
        break
      case DebateType.QUALITY_ASSESSMENT:
        items.push('Address identified quality issues')
        items.push('Implement quality improvements')
        break
      case DebateType.RISK_EVALUATION:
        items.push('Implement risk mitigation strategies')
        items.push('Set up risk monitoring')
        break
      case DebateType.FEATURE_PRIORITY:
        items.push('Update development roadmap')
        items.push('Communicate priorities to Developer agent')
        break
    }

    // Add decision-specific actions
    if (decision.decision.includes('Approved')) {
      items.push(`Proceed with: ${session.topic}`)
    } else if (decision.decision.includes('Rejected')) {
      items.push(`Document why ${session.topic} was rejected`)
      items.push('Explore alternative approaches')
    } else {
      items.push('Gather additional information')
      items.push('Schedule follow-up debate')
    }

    return items
  }

  /**
   * Extract lessons learned from debate
   */
  private extractLessons(session: DebateSession): string[] {
    const lessons: string[] = []

    // Analyze argument patterns
    const supportCount = session.arguments.filter(a =>
      a.stance === Stance.SUPPORT || a.stance === Stance.STRONGLY_SUPPORT
    ).length
    const opposeCount = session.arguments.filter(a =>
      a.stance === Stance.OPPOSE || a.stance === Stance.STRONGLY_OPPOSE
    ).length

    if (supportCount > opposeCount * 2) {
      lessons.push('Strong alignment on this type of decision')
    } else if (opposeCount > supportCount * 2) {
      lessons.push('Significant concerns about this approach')
    } else {
      lessons.push('Mixed opinions indicate need for more data')
    }

    // Check for pattern changes during debate
    const initialStances = session.arguments.slice(0, session.participants.length)
    const finalStances = session.arguments.slice(-session.participants.length)

    let changedMinds = 0
    for (let i = 0; i < session.participants.length; i++) {
      if (initialStances[i]?.stance !== finalStances[i]?.stance) {
        changedMinds++
      }
    }

    if (changedMinds > 0) {
      lessons.push(`${changedMinds} agents changed position after deliberation`)
      lessons.push('Evidence-based arguments can shift opinions')
    }

    // Extract high-confidence insights
    const highConfidenceArgs = session.arguments.filter(a => a.confidence > 0.8)
    for (const arg of highConfidenceArgs.slice(0, 2)) {
      lessons.push(`${arg.agentName}: ${arg.evidence[0]}`)
    }

    return lessons
  }

  /**
   * Helper methods
   */
  private getAgentRole(agentName: string): string {
    const roles: Record<string, string> = {
      Manager: 'Business Strategist',
      Developer: 'Technical Lead',
      Marketer: 'Marketing Specialist',
    }
    return roles[agentName] || 'Specialist'
  }

  private getAgentExpertise(agentName: string): string[] {
    const expertise: Record<string, string[]> = {
      Manager: ['strategy', 'planning', 'resource management', 'risk assessment'],
      Developer: ['architecture', 'implementation', 'performance', 'security'],
      Marketer: ['branding', 'campaigns', 'user engagement', 'growth'],
    }
    return expertise[agentName] || ['general']
  }

  private calculateCredibility(performanceHistory: any[]): number {
    if (performanceHistory.length === 0) return 0.5

    let totalScore = 0
    let weightSum = 0

    for (let i = 0; i < performanceHistory.length; i++) {
      const weight = 1 / (i + 1) // Recent performance weighted more
      const memory = performanceHistory[i].memory.content

      if (memory.success) {
        totalScore += weight
      }
      weightSum += weight
    }

    return Math.min(0.95, Math.max(0.1, totalScore / weightSum))
  }

  private generateClaim(
    agentName: string,
    stance: Stance,
    topic: string,
    focus: string
  ): string {
    const stanceText = {
      [Stance.STRONGLY_SUPPORT]: 'strongly recommend proceeding with',
      [Stance.SUPPORT]: 'support',
      [Stance.NEUTRAL]: 'am neutral about',
      [Stance.OPPOSE]: 'have concerns about',
      [Stance.STRONGLY_OPPOSE]: 'strongly advise against',
    }

    return `From a ${focus} perspective, I ${stanceText[stance]} ${topic}`
  }

  private generateRebuttal(participant: DebateParticipant, argument: Argument): string {
    const rebuttals = [
      `From my ${participant.role} perspective, this overlooks critical factors.`,
      `My analysis suggests a different approach would be more effective.`,
      `The evidence doesn't fully support that conclusion.`,
      `We should consider the ${participant.expertise[0]} implications.`,
    ]
    return rebuttals[Math.floor(Math.random() * rebuttals.length)]
  }

  private generateSupport(participant: DebateParticipant, argument: Argument): string {
    const supports = [
      `This aligns well with ${participant.expertise[0]} best practices.`,
      `My experience confirms this approach works.`,
      `The evidence strongly supports this position.`,
      `From a ${participant.role} standpoint, this makes sense.`,
    ]
    return supports[Math.floor(Math.random() * supports.length)]
  }

  private async notifyParticipants(session: DebateSession): Promise<void> {
    // Store debate initiation message for each participant
    for (const participant of session.participants) {
      await db.message.create({
        data: {
          projectId: session.projectId,
          senderId: 'debate_protocol',
          senderName: 'Debate Protocol',
          senderRole: 'system',
          content: `You have been invited to debate: "${session.topic}". Type: ${session.type}`,
        },
      })
    }
  }

  /**
   * Get debate history for a project
   */
  getDebateHistory(projectId: string): DebateOutcome[] {
    return this.debateHistory.get(projectId) || []
  }

  /**
   * Get active debate sessions
   */
  getActiveSessions(projectId?: string): DebateSession[] {
    const sessions = Array.from(this.activeSessions.values())
    return projectId
      ? sessions.filter(s => s.projectId === projectId)
      : sessions
  }

  /**
   * Update consensus rules
   */
  updateConsensusRules(rules: Partial<ConsensusRules>): void {
    this.consensusRules = { ...this.consensusRules, ...rules }
    console.log('[DebateProtocol] Consensus rules updated:', this.consensusRules)
  }
}

/**
 * Singleton instance
 */
export const debateProtocol = new DebateProtocol()

/**
 * Event types for type safety
 */
export interface DebateEvent {
  session: DebateSession
  round?: number
  consensusReached?: boolean
}