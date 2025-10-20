import { NextRequest, NextResponse } from 'next/server'
import { toolExecutor, landingPageTool } from '@/lib/tools'
import { BusinessInsights } from '@/types/agents'

/**
 * Test endpoint to generate a landing page
 * GET /api/test-landing
 */
export async function GET(request: NextRequest) {
  try {
    console.log('[Test Landing] Starting landing page generation test...')

    // Sample business insights for testing
    const testInsights: BusinessInsights = {
      businessName: 'Triumphus',
      tagline: 'From Idea to Business in 60 Seconds',
      description: 'AI-powered platform that transforms your business ideas into real, revenue-generating companies',
      problemStatement: 'Entrepreneurs spend months building businesses that fail because they lack proper strategy, technical skills, or marketing expertise',
      solution: 'We provide AI agents that act as your complete business team - strategist, developer, marketer - building real business assets automatically',
      uniqueValue: 'Not just advice - we create real landing pages, deploy actual code, send real marketing emails',
      targetMarket: 'Indie hackers, solopreneurs, and aspiring entrepreneurs',
      marketSize: 'millions of aspiring entrepreneurs',
      competitors: ['Bubble.io', 'Webflow', 'WordPress'],
      competitiveAdvantage: 'Full business automation with AI agents that actually DO the work',
      revenueModel: 'SaaS subscription',
      pricingStrategy: '$49-299/month based on features',
      mvpFeatures: [
        'AI-Powered Onboarding',
        'Instant Landing Pages',
        'Automated Deployment',
        'Email Waitlist Builder',
        'Real-time Analytics',
        'One-Click Launch'
      ],
      timeline: '7 days',
      budget: '$1000',
      vision: 'Democratize entrepreneurship by making business creation accessible to everyone',
      mission: 'Empower 1 million entrepreneurs to launch successful businesses',
      coreValues: ['Innovation', 'Accessibility', 'Results-Driven'],
      successMetrics: ['10 paying customers in week 1', '$15K MRR in 90 days', '100+ businesses launched'],
      yearOneGoals: ['1000 customers', '$50K MRR', 'Full automation suite'],
      challenges: ['Customer acquisition', 'Platform reliability', 'AI costs'],
      risks: ['Competition from established players', 'AI API limitations'],
    }

    // Execute the landing page tool
    const result = await toolExecutor.executeTool(
      'landing-page-generator',
      {
        businessInsights: testInsights,
        style: {
          template: 'modern',
          heroLayout: 'center',
          ctaStyle: 'both'
        },
        includeWaitlist: true
      },
      {
        userId: 'test-user',
        projectId: 'test-project',
        agentId: 'test-agent',
        agentName: 'TestAgent',
        environment: 'development'
      }
    )

    if (!result.success) {
      throw new Error(result.error || 'Failed to generate landing page')
    }

    // Return the generated HTML for preview
    const { html, css, js } = result.output as any

    // Combine into a single HTML file for easy preview
    const fullHtml = html
      .replace('<link rel="stylesheet" href="styles.css">', `<style>${css}</style>`)
      .replace('<script src="script.js"></script>', `<script>${js}</script>`)

    return new NextResponse(fullHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    })
  } catch (error) {
    console.error('[Test Landing] Error:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate landing page',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

/**
 * POST endpoint to test with custom business data
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { businessInsights, style, includeWaitlist = true } = body

    if (!businessInsights) {
      return NextResponse.json(
        { error: 'Business insights are required' },
        { status: 400 }
      )
    }

    // Execute the landing page tool
    const result = await toolExecutor.executeTool(
      'landing-page-generator',
      {
        businessInsights,
        style: style || {
          template: 'modern',
          heroLayout: 'center',
          ctaStyle: 'both'
        },
        includeWaitlist
      },
      {
        userId: 'test-user',
        projectId: 'test-project',
        agentId: 'test-agent',
        agentName: 'TestAgent',
        environment: 'development'
      }
    )

    if (!result.success) {
      throw new Error(result.error || 'Failed to generate landing page')
    }

    return NextResponse.json({
      success: true,
      output: result.output,
      metadata: result.metadata,
    })
  } catch (error) {
    console.error('[Test Landing] Error:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate landing page',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}