import { NextResponse } from 'next/server'
import { ManagerAgent } from '@/lib/agents/manager'
import { BusinessIdea } from '@/types/agents'

export async function POST(request: Request) {
  try {
    const businessIdea: BusinessIdea = await request.json()

    // Generate a unique ID for this business package
    const id = generateUniqueId()

    // In production, you would:
    // 1. Save to database
    // 2. Start background job to process with agents
    // 3. Return immediately with the ID

    // For now, we'll just process synchronously (in production, use queues)
    const manager = new ManagerAgent()
    const strategy = await manager.analyzeBusiness(businessIdea)

    // TODO: Call Developer and Marketer agents
    // TODO: Save all outputs to database
    // TODO: Generate downloadable files

    return NextResponse.json({
      id,
      message: 'Your business package is being created',
      estimatedTime: '30 minutes',
    })
  } catch (error) {
    console.error('Error generating business package:', error)
    return NextResponse.json(
      { error: 'Failed to generate business package' },
      { status: 500 }
    )
  }
}

function generateUniqueId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}