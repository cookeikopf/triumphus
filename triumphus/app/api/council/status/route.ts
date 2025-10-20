/**
 * API Route: Get Council status and health
 * Endpoint: GET /api/council/status
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { theCouncil } from '@/lib/council/TheCouncil'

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

    // Get Council status
    const health = await theCouncil.getSystemHealth(projectId)
    const allocation = theCouncil.getResourceAllocation(projectId)
    const decisions = theCouncil.getDecisions(projectId)
    const alerts = theCouncil.getAlerts(false) // Unacknowledged alerts
    const policies = theCouncil.getPolicies()

    // Get recent Council activities from audit log
    const recentActivities = await db.auditLogEntry.findMany({
      where: {
        projectId,
        agentName: 'TheCouncil',
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: 10,
    })

    return NextResponse.json({
      projectId,
      health: {
        overall: health.overall,
        metrics: health.metrics,
        recommendations: health.recommendations,
        alertCount: health.alerts.length,
      },
      resources: allocation ? {
        allocations: Object.fromEntries(allocation.allocations),
        limits: Object.fromEntries(allocation.limits),
        usage: Object.fromEntries(allocation.usage),
        efficiency: allocation.efficiency,
        lastUpdated: allocation.lastUpdated,
      } : null,
      decisions: {
        total: decisions.length,
        approved: decisions.filter(d => d.approved).length,
        pending: decisions.filter(d => !d.approved && !d.implementedAt).length,
        recent: decisions.slice(-5).map(d => ({
          type: d.type,
          description: d.description,
          approved: d.approved,
          implementedAt: d.implementedAt,
        })),
      },
      alerts: alerts.map(a => ({
        id: a.id,
        severity: a.severity,
        message: a.message,
        timestamp: a.timestamp,
      })),
      policies: {
        active: policies.filter(p => p.enforced).length,
        total: policies.length,
      },
      recentActivities: recentActivities.map(activity => ({
        action: activity.action,
        timestamp: activity.timestamp,
        details: JSON.parse(activity.details || '{}'),
      })),
    })

  } catch (error) {
    console.error('[API] Error getting Council status:', error)
    return NextResponse.json(
      {
        error: 'Failed to get Council status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}