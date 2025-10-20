/**
 * Code Execution API
 * Executes code in secure sandbox with Judge0
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/security/csrf'
import { withRateLimit } from '@/lib/rate-limiting/upstash'
import { codeExecutionTool } from '@/lib/tools/CodeExecutionTool'
import { Language } from '@/lib/services/judge0'
import { z } from 'zod'

// Validation schema
const executeCodeSchema = z.object({
  code: z.string().min(1, 'Code is required').max(65536, 'Code exceeds maximum size'),
  language: z.string().min(1, 'Language is required'),
  stdin: z.string().optional(),
  expectedOutput: z.string().optional(),
  projectId: z.string().uuid('Invalid project ID').optional(),
})

/**
 * POST /api/code/execute
 * Execute code in sandbox
 */
export async function POST(request: NextRequest) {
  console.log('[API /api/code/execute] POST request received')

  try {
    const response = await withAuth(request, async (req, session) => {
      // Apply rate limiting for code execution (stricter limits)
      const rateLimitError = await withRateLimit(req, 'codeExecution', session.user.id)
      if (rateLimitError) return rateLimitError

      // Parse and validate request body
      const body = await req.json()
      const validated = executeCodeSchema.parse(body)

      console.log(`[API /api/code/execute] Executing ${validated.language} code for user ${session.user.id}`)

      // Prepare execution context
      const context = {
        userId: session.user.id,
        projectId: validated.projectId || 'sandbox',
        agentId: 'user-sandbox',
        agentName: 'User',
        environment: 'production' as const,
      }

      // Execute code
      const result = await codeExecutionTool.execute(
        {
          code: validated.code,
          language: validated.language as Language,
          stdin: validated.stdin,
          expectedOutput: validated.expectedOutput,
        },
        context
      )

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error || 'Code execution failed',
          },
          { status: 400 }
        )
      }

      // Return execution result
      return NextResponse.json({
        success: true,
        output: result.output,
        metadata: result.metadata,
      })
    })
    return response
  } catch (error) {
    console.error('[API /api/code/execute] Error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: error.errors,
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Code execution failed',
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/code/execute?userId=xxx
 * Get code execution limits for user
 */
export async function GET(request: NextRequest) {
  console.log('[API /api/code/execute] GET request received')

  try {
    const response = await withAuth(request, async (req, session) => {
      // Get user's execution limits
      const limits = await (codeExecutionTool as any).getUserLimits(session.user.id)

      // Get available languages
      const languages = await codeExecutionTool.getAvailableLanguages(session.user.id)

      return NextResponse.json({
        success: true,
        tier: limits.tier,
        executionsRemaining: limits.executionsRemaining,
        maxExecutionTime: limits.maxExecutionTime,
        maxMemoryMB: limits.maxMemoryMB,
        availableLanguages: languages,
        canExecute: limits.canExecute,
        message: limits.error,
      })
    })
    return response
  } catch (error) {
    console.error('[API /api/code/execute] Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get limits',
      },
      { status: 500 }
    )
  }
}