/**
 * Agent Execution API
 * Triggers agent workflow for a project
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/security/csrf'
import { withRateLimit } from '@/lib/rate-limiting/upstash'
import { orchestrator } from '@/lib/agents/AgentOrchestrator'
import { intelligentOrchestrator } from '@/lib/agents/IntelligentOrchestrator'
import { executeAgentSchema, validateRequestBody, handleValidationError } from '@/lib/validation/schemas'

/**
 * POST /api/agents/execute
 * Trigger agent execution for a project (with CSRF protection)
 */
export async function POST(request: NextRequest) {
  console.log('[API /api/agents/execute] POST request received')

  try {
    const response = await withAuth(request, async (req, session) => {
      // Apply rate limiting for AI generation (10 req/min)
      const rateLimitError = await withRateLimit(req, 'aiGeneration', session.user.id)
      if (rateLimitError) return rateLimitError

      const body = await req.json()
      const validated = executeAgentSchema.parse(body)

      console.log('[API /api/agents/execute] User:', session.user.id, 'Project:', validated.projectId)

      // Start agent execution in background
      console.log('[API /api/agents/execute] Starting agent execution...')

      // Start intelligent orchestration in background (don't await)
      intelligentOrchestrator.startProject(validated.projectId, session.user.id).then(() => {
        console.log('[API /api/agents/execute] Intelligent orchestration started successfully')
      }).catch((error) => {
        console.error('[API /api/agents/execute] Orchestration error:', error)
      })

      // Return immediately
      return NextResponse.json({
        success: true,
        message: 'Agent execution started in background',
        projectId: validated.projectId,
      })
    })
    return response
  } catch (error) {
    console.error('[API /api/agents/execute] Error:', error)
    return handleValidationError(error)
  }
}

/**
 * GET /api/agents/execute?projectId=xxx
 * Get execution status for a project
 */
export async function GET(request: NextRequest) {
  console.log('[API /api/agents/execute] GET request received')

  try {
    const response = await withAuth(request, async (req, session) => {
      // Apply rate limiting for API calls (100 req/min)
      const rateLimitError = await withRateLimit(req, 'api', session.user.id)
      if (rateLimitError) return rateLimitError

      const { searchParams } = new URL(req.url)
      const projectId = searchParams.get('projectId')

      if (!projectId) {
        return NextResponse.json(
          { error: 'projectId is required' },
          { status: 400 }
        )
      }

      console.log('[API /api/agents/execute] Getting status for project:', projectId)

      const status = await intelligentOrchestrator.getStatus(projectId)

      return NextResponse.json({
        success: true,
        ...status,
      })
    })
    return response
  } catch (error) {
    console.error('[API /api/agents/execute] Error:', error)
    return NextResponse.json(
      {
        error: 'Failed to get status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
