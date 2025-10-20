import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

/**
 * Test endpoint to verify Google Gemini API integration
 */
export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.GOOGLE_AI_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GOOGLE_AI_API_KEY not configured in environment' },
        { status: 500 }
      )
    }

    // Initialize Google Generative AI
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    // Simple test prompt
    const prompt = 'Say "Hello from Google Gemini API!" and confirm you are working correctly.'

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    return NextResponse.json({
      success: true,
      provider: 'Google Gemini',
      model: 'gemini-1.5-flash',
      response: text,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[Test AI] Error:', error)
    return NextResponse.json(
      {
        error: 'Failed to call Google Gemini API',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
