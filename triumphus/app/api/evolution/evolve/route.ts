/**
 * API Route: Evolve Strategy
 * POST /api/evolution/evolve
 */

import { NextResponse } from 'next/server'
import { darwinEngine } from '@/lib/evolution'
import { z } from 'zod'

const EvolveStrategySchema = z.object({
  scenario: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    actions: z.array(z.any()),
    variables: z.record(z.any()),
  }),
  projectId: z.string(),
  agentId: z.string(),
  userId: z.string(),
  config: z.object({
    populationSize: z.number().optional(),
    generationLimit: z.number().optional(),
    mutationRate: z.number().optional(),
    crossoverRate: z.number().optional(),
  }).optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validation = EvolveStrategySchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { scenario, projectId, agentId, userId, config } = validation.data

    const context = {
      projectId,
      agentId,
      userId,
      environment: process.env.NODE_ENV === 'production' ? 'production' as const : 'development' as const,
      dryRun: false,
    }

    console.log(`[API] Evolving strategy: ${scenario.name}`)

    const summary = await darwinEngine.evolveStrategy(scenario, context, config)

    return NextResponse.json({
      success: true,
      summary
    })
  } catch (error) {
    console.error('[API] Evolution error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Evolution failed'
      },
      { status: 500 }
    )
  }
}
