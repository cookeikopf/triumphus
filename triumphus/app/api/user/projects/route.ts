/**
 * User Projects API
 * Get user's projects list and create new projects
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/security/csrf'
import { withRateLimit } from '@/lib/rate-limiting/upstash'
import { db } from '@/lib/db'
import {
  createProjectSchema,
  validateRequestBody,
  handleValidationError
} from '@/lib/validation/schemas'

/**
 * GET /api/user/projects
 * Get current user's projects
 */
export async function GET(request: NextRequest) {
  console.log('[API /api/user/projects] GET request received')

  try {
    const response = await withAuth(request, async (req, session) => {
      // Apply rate limiting for API calls (100 req/min)
      const rateLimitError = await withRateLimit(req, 'api', session.user.id)
      if (rateLimitError) return rateLimitError

      console.log('[API /api/user/projects] User authenticated:', session.user.id, session.user.email)

      const projects = await db.project.findMany({
        where: {
          userId: session.user.id,
        },
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          name: true,
          status: true,
          phase: true,
          overallProgress: true,
          createdAt: true,
          updatedAt: true,
        },
      })

      console.log('[API /api/user/projects] Found', projects.length, 'projects for user', session.user.id)

      return NextResponse.json({
        success: true,
        projects,
      })
    })

    return response
  } catch (error) {
    console.error('[API /api/user/projects] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/user/projects
 * Create a new project (with CSRF protection)
 */
export async function POST(request: NextRequest) {
  console.log('[API /api/user/projects] POST request received')

  try {
    // Validate and create project with auth + CSRF protection
    const response = await withAuth(request, async (req, session) => {
      // Apply rate limiting for API calls (100 req/min)
      const rateLimitError = await withRateLimit(req, 'api', session.user.id)
      if (rateLimitError) return rateLimitError

      // Validate request body
      const data = await validateRequestBody(req, createProjectSchema)

      console.log('[API /api/user/projects] Creating project for user:', session.user.id)

      // Create project
      const project = await db.project.create({
        data: {
          name: data.name,
          description: data.description || '',
          industry: data.businessInsights?.industry || 'General',
          targetMarket: data.businessInsights?.targetAudience || 'General',
          userId: session.user.id,
          status: 'processing',
          phase: 'strategy',
          overallProgress: 0,
        },
        select: {
          id: true,
          name: true,
          description: true,
          status: true,
          phase: true,
          overallProgress: true,
          createdAt: true,
          updatedAt: true,
        },
      })

      console.log('[API /api/user/projects] Project created:', project.id)

      return NextResponse.json({
        success: true,
        project,
      }, { status: 201 })
    })

    return response
  } catch (error) {
    console.error('[API /api/user/projects] Error:', error)
    return handleValidationError(error)
  }
}
