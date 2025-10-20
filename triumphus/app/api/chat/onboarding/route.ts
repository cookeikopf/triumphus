import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/middleware'
import { withRateLimit } from '@/lib/rate-limiting/upstash'
import { db } from '@/lib/db'
import { OnboardingAgent, OnboardingConversation, OnboardingPhase, ConversationMessage } from '@/lib/agents/OnboardingAgent'

interface Message {
  role: 'ai' | 'user'
  content: string
  timestamp: Date
}

interface OnboardingRequest {
  messages: Message[]
  conversationId?: string
}

// Initialize the OnboardingAgent
const onboardingAgent = new OnboardingAgent()

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()

    // Apply rate limiting for AI generation (10 req/min)
    const rateLimitError = await withRateLimit(request, 'aiGeneration', user.id)
    if (rateLimitError) return rateLimitError

    const body: OnboardingRequest = await request.json()
    const { messages, conversationId } = body

    console.log('[Onboarding] Processing request for user:', user.id)

    // Convert messages to OnboardingAgent format
    const conversationMessages: ConversationMessage[] = messages.map(msg => ({
      role: msg.role === 'ai' ? 'agent' : 'user',
      content: msg.content,
      timestamp: new Date(msg.timestamp),
    }))

    // Get or create project for this onboarding session
    // IMPORTANT: Only create if this is the FIRST message (no existing project)
    let project = conversationId
      ? await db.project.findUnique({ where: { id: conversationId } })
      : null

    if (!project && conversationMessages.length <=  2) {
      // Create a new project ONLY for the first message
      project = await db.project.create({
        data: {
          userId: user.id,
          name: 'New Business',
          description: '',
          industry: 'Technology', // Default, will be updated when insights are extracted
          targetMarket: 'General', // Default, will be updated when insights are extracted
          status: 'ONBOARDING',
          phase: 'DISCOVERY',
          overallProgress: 0,
        },
      })
      console.log('[Onboarding] Created project:', project.id)
    } else if (!project) {
      // If no conversationId provided and not first message, error
      return NextResponse.json(
        { error: 'Missing conversationId for ongoing conversation' },
        { status: 400 }
      )
    }

    // Extract insights from conversation so far
    const insights = conversationMessages.length > 0
      ? await onboardingAgent.extractInsights(conversationMessages, user.id)
      : {}

    // Determine current phase (pass message count for length-based completion)
    const currentPhase = onboardingAgent.determinePhase(insights, conversationMessages.length)

    // Build conversation object
    const conversation: OnboardingConversation = {
      messages: conversationMessages,
      currentPhase,
      extractedInsights: insights,
    }

    // Execute agent to get next response
    const result = await onboardingAgent.execute({
      id: `onboarding-${project.id}`,
      projectId: project.id,
      userId: user.id,
      agentName: 'OnboardingAgent',
      type: 'ONBOARDING',
      input: { conversation },
      status: 'RUNNING',
      priority: 1,
      createdAt: new Date(),
    })

    if (!result.success) {
      throw new Error(result.error || 'Agent execution failed')
    }

    // Check if onboarding is complete
    const isComplete = result.output.phase === OnboardingPhase.COMPLETE

    if (isComplete) {
      console.log('[Onboarding] Flow complete, updating project...')

      // Update project with final data
      await db.project.update({
        where: { id: project.id },
        data: {
          name: insights.businessName || 'My Business',
          description: insights.description || '',
          targetMarket: insights.targetMarket || '',
          budget: insights.budget || '',
          timeline: insights.timeline || '',
          goals: insights.yearOneGoals?.join(', ') || '',
          challenges: insights.challenges?.join(', ') || '',
          status: 'ACTIVE',
          phase: 'STRATEGY',
        },
      })

      return NextResponse.json({
        message: result.output.message,
        phase: result.output.phase,
        isComplete: true,
        conversationId: project.id,
        masterPrompt: result.output.masterPrompt,
        insights: result.output.insights,
      })
    }

    return NextResponse.json({
      message: result.output.message,
      phase: result.output.phase,
      isComplete: false,
      conversationId: project.id,
      insights: result.output.insights,
    })
  } catch (error) {
    console.error('[Onboarding] Error:', error)
    return NextResponse.json(
      {
        error: 'Failed to process conversation',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
