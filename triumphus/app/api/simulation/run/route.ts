/**
 * API Route: Run Simulation
 * POST /api/simulation/run
 */

import { NextResponse } from 'next/server'
import { simulationSandbox } from '@/lib/simulation'
import { z } from 'zod'

const RunSimulationSchema = z.object({
  scenario: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    actions: z.array(z.any()),
    variables: z.record(z.any()),
    constraints: z.object({
      maxCost: z.number().optional(),
      maxTime: z.number().optional(),
      maxTokens: z.number().optional(),
    }).optional(),
  }),
  projectId: z.string(),
  agentId: z.string(),
  userId: z.string(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validation = RunSimulationSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { scenario, projectId, agentId, userId } = validation.data

    const context = {
      projectId,
      agentId,
      userId,
      environment: process.env.NODE_ENV === 'production' ? 'production' as const : 'development' as const,
      dryRun: false,
    }

    console.log(`[API] Running simulation: ${scenario.name}`)

    const result = await simulationSandbox.runSimulation(scenario, context)

    return NextResponse.json({
      success: true,
      result
    })
  } catch (error) {
    console.error('[API] Simulation error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Simulation failed'
      },
      { status: 500 }
    )
  }
}
