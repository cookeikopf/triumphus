/**
 * API Route: Manually trigger feedback collection for a project
 * Endpoint: POST /api/feedback/collect
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { z } from 'zod'
import { feedbackLoop } from '@/lib/feedback/FeedbackLoop'

// Request schema
const collectFeedbackSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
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
    const validation = collectFeedbackSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid request',
          details: validation.error.flatten().fieldErrors
        },
        { status: 400 }
      )
    }

    const { projectId } = validation.data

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

    // Trigger feedback collection
    console.log(`[API] Manually triggering feedback collection for project ${projectId}`)
    await feedbackLoop.collectFeedback(projectId)

    // Get the performance summary
    const summary = await feedbackLoop.getPerformanceSummary(projectId)

    // Log the manual trigger
    await db.auditLogEntry.create({
      data: {
        projectId,
        agentName: 'FeedbackLoop',
        action: 'MANUAL_FEEDBACK_TRIGGER',
        type: 'info',
        details: JSON.stringify({
          triggeredBy: session.user.id,
          timestamp: new Date().toISOString(),
          metricsCollected: summary.metrics.length,
        }),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Feedback collection triggered successfully',
      summary: {
        overallHealth: summary.overallHealth,
        metricsCollected: summary.metrics.length,
        learningsGenerated: summary.learnings.length,
        topRecommendations: summary.recommendations,
      },
    })

  } catch (error) {
    console.error('[API] Error triggering feedback collection:', error)
    return NextResponse.json(
      {
        error: 'Failed to trigger feedback collection',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/feedback/collect?projectId=xxx
 * Get the current feedback status and summary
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
      include: {
        auditLogs: {
          where: {
            agentName: 'FeedbackLoop',
            action: {
              in: ['METRIC_COLLECTED', 'MANUAL_FEEDBACK_TRIGGER'],
            },
          },
          orderBy: {
            timestamp: 'desc',
          },
          take: 10,
        },
      },
    })

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      )
    }

    // Get performance summary
    const summary = await feedbackLoop.getPerformanceSummary(projectId)

    // Get last collection time
    const lastCollection = project.auditLogs.find(
      (log: any) => log.action === 'METRIC_COLLECTED'
    )

    return NextResponse.json({
      projectId,
      lastCollected: lastCollection?.timestamp || null,
      summary: {
        overallHealth: summary.overallHealth,
        metrics: summary.metrics,
        learnings: summary.learnings,
        recommendations: summary.recommendations,
      },
      recentActivity: project.auditLogs.map((log: any) => ({
        action: log.action,
        timestamp: log.timestamp,
        details: JSON.parse(log.details || '{}'),
      })),
    })

  } catch (error) {
    console.error('[API] Error getting feedback summary:', error)
    return NextResponse.json(
      {
        error: 'Failed to get feedback summary',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}