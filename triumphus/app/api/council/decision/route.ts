/**
 * API Route: Propose a decision to The Council
 * Endpoint: POST /api/council/decision
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { z } from 'zod'
import { theCouncil, DecisionType, CouncilRole } from '@/lib/council/TheCouncil'

// Request schema
const proposeDecisionSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  type: z.enum([
    'resource_allocation',
    'strategic_pivot',
    'emergency_stop',
    'quality_override',
    'human_escalation',
    'system_upgrade',
    'agent_intervention',
  ]),
  description: z.string().min(1, 'Description is required'),
  rationale: z.string().min(1, 'Rationale is required'),
  reversible: z.boolean().optional(),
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
    const validation = proposeDecisionSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid request',
          details: validation.error.flatten().fieldErrors
        },
        { status: 400 }
      )
    }

    const { projectId, type, description, rationale, reversible = true } = validation.data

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
    const decisionTypeMap: Record<string, DecisionType> = {
      resource_allocation: DecisionType.RESOURCE_ALLOCATION,
      strategic_pivot: DecisionType.STRATEGIC_PIVOT,
      emergency_stop: DecisionType.EMERGENCY_STOP,
      quality_override: DecisionType.QUALITY_OVERRIDE,
      human_escalation: DecisionType.HUMAN_ESCALATION,
      system_upgrade: DecisionType.SYSTEM_UPGRADE,
      agent_intervention: DecisionType.AGENT_INTERVENTION,
    }

    const decisionType = decisionTypeMap[type]

    // Propose decision to The Council
    console.log(`[API] Proposing Council decision: ${description}`)
    await theCouncil.proposeDecision({
      id: `user_decision_${Date.now()}`,
      type: decisionType,
      projectId,
      description,
      rationale,
      proposedBy: CouncilRole.HUMAN_LIAISON, // User proposals go through Human Liaison
      approved: false,
      reversible,
    })

    // Log the proposal
    await db.auditLogEntry.create({
      data: {
        projectId,
        agentName: 'TheCouncil',
        action: 'USER_PROPOSED_DECISION',
        type: 'info',
        details: JSON.stringify({
          proposedBy: session.user.id,
          type: decisionType,
          description,
          rationale,
        }),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Decision proposed to The Council',
      decision: {
        type: decisionType,
        description,
        status: 'pending_vote',
      },
    })

  } catch (error) {
    console.error('[API] Error proposing Council decision:', error)
    return NextResponse.json(
      {
        error: 'Failed to propose decision',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/council/decision
 * Acknowledge an alert
 */
export async function PUT(req: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { alertId } = body

    if (!alertId) {
      return NextResponse.json(
        { error: 'Alert ID is required' },
        { status: 400 }
      )
    }

    // Acknowledge the alert
    theCouncil.acknowledgeAlert(alertId)

    return NextResponse.json({
      success: true,
      message: 'Alert acknowledged',
    })

  } catch (error) {
    console.error('[API] Error acknowledging alert:', error)
    return NextResponse.json(
      {
        error: 'Failed to acknowledge alert',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}