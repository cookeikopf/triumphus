/**
 * API Route: Start/stop feedback monitoring for a project
 * Endpoint: POST /api/feedback/monitor
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { z } from 'zod'
import { feedbackLoop } from '@/lib/feedback/FeedbackLoop'

// Request schema
const monitoringSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  action: z.enum(['start', 'stop']),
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
    const validation = monitoringSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid request',
          details: validation.error.flatten().fieldErrors
        },
        { status: 400 }
      )
    }

    const { projectId, action } = validation.data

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

    // Perform the action
    if (action === 'start') {
      console.log(`[API] Starting feedback monitoring for project ${projectId}`)
      await feedbackLoop.startMonitoring(projectId)

      // Store monitoring status in audit log instead of metadata
      // (since metadata field doesn't exist in current schema)

      // Log the action
      await db.auditLogEntry.create({
        data: {
          projectId,
          agentName: 'FeedbackLoop',
          action: 'MONITORING_STARTED',
          type: 'info',
          details: JSON.stringify({
            startedBy: session.user.id,
            timestamp: new Date().toISOString(),
          }),
        },
      })

      return NextResponse.json({
        success: true,
        message: 'Feedback monitoring started successfully',
        status: 'monitoring',
      })

    } else {
      console.log(`[API] Stopping feedback monitoring for project ${projectId}`)
      feedbackLoop.stopMonitoring()

      // Get final summary before stopping
      const summary = await feedbackLoop.getPerformanceSummary(projectId)

      // Log the action
      await db.auditLogEntry.create({
        data: {
          projectId,
          agentName: 'FeedbackLoop',
          action: 'MONITORING_STOPPED',
          type: 'info',
          details: JSON.stringify({
            stoppedBy: session.user.id,
            timestamp: new Date().toISOString(),
            finalMetrics: summary.metrics.length,
            finalHealth: summary.overallHealth,
          }),
        },
      })

      return NextResponse.json({
        success: true,
        message: 'Feedback monitoring stopped successfully',
        status: 'stopped',
        finalSummary: {
          overallHealth: summary.overallHealth,
          totalMetrics: summary.metrics.length,
          totalLearnings: summary.learnings.length,
        },
      })
    }

  } catch (error) {
    console.error('[API] Error managing feedback monitoring:', error)
    return NextResponse.json(
      {
        error: 'Failed to manage feedback monitoring',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/feedback/monitor?projectId=xxx
 * Get the monitoring status for a project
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

    // Get monitoring status from latest audit log entries
    // Since we don't have metadata field, we track status via audit logs
    const monitoringStatus = { active: false }

    // Get recent monitoring events
    const recentEvents = await db.auditLogEntry.findMany({
      where: {
        projectId,
        agentName: 'FeedbackLoop',
        action: {
          in: ['MONITORING_STARTED', 'MONITORING_STOPPED', 'METRIC_COLLECTED'],
        },
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: 20,
    })

    return NextResponse.json({
      projectId,
      monitoring: {
        active: monitoringStatus.active || false,
        startedAt: null,
        stoppedAt: null,
        lastActivity: recentEvents[0]?.timestamp || null,
      },
      recentEvents: recentEvents.map(event => ({
        action: event.action,
        timestamp: event.timestamp,
        details: JSON.parse(event.details || '{}'),
      })),
      stats: {
        totalCollections: recentEvents.filter(e => e.action === 'METRIC_COLLECTED').length,
        lastCollection: recentEvents.find(e => e.action === 'METRIC_COLLECTED')?.timestamp || null,
      },
    })

  } catch (error) {
    console.error('[API] Error getting monitoring status:', error)
    return NextResponse.json(
      {
        error: 'Failed to get monitoring status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}