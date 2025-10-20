/**
 * API Route: Initiate an agent debate
 * Endpoint: POST /api/debate/initiate
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { z } from 'zod'
import { debateProtocol, DebateType } from '@/lib/debate/DebateProtocol'

// Request schema
const initiateDebateSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  topic: z.string().min(1, 'Debate topic is required'),
  type: z.enum([
    'strategy_review',
    'design_decision',
    'marketing_approach',
    'resource_allocation',
    'quality_assessment',
    'risk_evaluation',
    'feature_priority',
  ]).optional(),
  context: z.record(z.any()).optional(),
  requiredParticipants: z.array(z.string()).optional(),
})

export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      )
    }

    // Parse and validate request body
    const body = await req.json()
    const validation = initiateDebateSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid request',
          details: validation.error.flatten().fieldErrors
        },
        { status: 400 }
      )
    }

    const { projectId, topic, type = 'strategy_review', context = {}, requiredParticipants } = validation.data

    // Verify user owns the project
    const project = await db.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    })

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      )
    }

    // Map string to enum
    const debateTypeMap: Record<string, DebateType> = {
      strategy_review: DebateType.STRATEGY_REVIEW,
      design_decision: DebateType.DESIGN_DECISION,
      marketing_approach: DebateType.MARKETING_APPROACH,
      resource_allocation: DebateType.RESOURCE_ALLOCATION,
      quality_assessment: DebateType.QUALITY_ASSESSMENT,
      risk_evaluation: DebateType.RISK_EVALUATION,
      feature_priority: DebateType.FEATURE_PRIORITY,
    }

    const debateType = debateTypeMap[type]

    // Initiate debate
    console.log(`[API] Initiating debate: ${topic}`)
    const debate = await debateProtocol.initiateDebate(
      projectId,
      debateType,
      topic,
      {
        ...context,
        initiatedBy: session.user.id,
        initiatedAt: new Date().toISOString(),
      },
      requiredParticipants
    )

    // Log the initiation
    await db.auditLogEntry.create({
      data: {
        projectId,
        agentName: 'DebateProtocol',
        action: 'USER_INITIATED_DEBATE',
        type: 'info',
        details: JSON.stringify({
          initiatedBy: session.user.id,
          topic,
          type: debateType,
          sessionId: debate.id,
        }),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Debate initiated successfully',
      debate: {
        id: debate.id,
        topic: debate.topic,
        type: debate.type,
        status: debate.status,
        participants: debate.participants.map(p => ({
          name: p.agentName,
          role: p.role,
          credibility: p.credibilityScore,
        })),
        startedAt: debate.startedAt,
      },
    })

  } catch (error) {
    console.error('[API] Error initiating debate:', error)
    return NextResponse.json(
      {
        error: 'Failed to initiate debate',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/debate/initiate?projectId=xxx
 * Get active debates and history for a project
 */
export async function GET(req: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      )
    }

    // Get project ID from query params
    const { searchParams } = new URL(req.url)
    const projectId = searchParams.get('projectId')

    if (!projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      )
    }

    // Verify user owns the project
    const project = await db.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    })

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      )
    }

    // Get active debates
    const activeSessions = debateProtocol.getActiveSessions(projectId)

    // Get debate history
    const history = debateProtocol.getDebateHistory(projectId)

    // Get recent debate events from audit log
    const recentEvents = await db.auditLogEntry.findMany({
      where: {
        projectId,
        agentName: 'DebateProtocol',
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: 20,
    })

    return NextResponse.json({
      projectId,
      activeSessions: activeSessions.map(session => ({
        id: session.id,
        topic: session.topic,
        type: session.type,
        status: session.status,
        participants: session.participants.length,
        arguments: session.arguments.length,
        startedAt: session.startedAt,
      })),
      history: history.map(outcome => ({
        decision: outcome.decision,
        confidence: outcome.confidence,
        consensus: outcome.consensus,
        actionItems: outcome.actionItems,
        lessonsLearned: outcome.lessonsLearned,
      })),
      recentEvents: recentEvents.map(event => ({
        action: event.action,
        timestamp: event.timestamp,
        details: JSON.parse(event.details || '{}'),
      })),
      stats: {
        totalDebates: history.length,
        consensusRate: history.filter(h => h.consensus).length / (history.length || 1),
        averageConfidence: history.reduce((sum, h) => sum + h.confidence, 0) / (history.length || 1),
      },
    })

  } catch (error) {
    console.error('[API] Error getting debate status:', error)
    return NextResponse.json(
      {
        error: 'Failed to get debate status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}