import OpenAI from 'openai'

// Lazy initialization to avoid worker issues during build
let openai: OpenAI | null = null

function getOpenAIClient(): OpenAI {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
    })
  }
  return openai
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface CompletionOptions {
  model?: string
  temperature?: number
  maxTokens?: number
  stream?: boolean
}

export async function generateCompletion(
  messages: ChatMessage[],
  options: CompletionOptions = {}
): Promise<string> {
  const {
    model = 'gpt-4-turbo-preview',
    temperature = 0.7,
    maxTokens = 2000,
    stream = false,
  } = options

  try {
    const client = getOpenAIClient()

    if (stream) {
      // For streaming responses (future implementation)
      const stream = await client.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      })

      // Handle stream (this would be processed differently in production)
      let result = ''
      for await (const chunk of stream) {
        result += chunk.choices[0]?.delta?.content || ''
      }
      return result
    } else {
      // Regular completion
      const completion = await client.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
      })

      return completion.choices[0]?.message?.content || ''
    }
  } catch (error) {
    console.error('OpenAI API error:', error)
    throw new Error('Failed to generate completion')
  }
}

// Specific function for agent completions
export async function generateAgentResponse(
  systemPrompt: string,
  userPrompt: string,
  options: CompletionOptions = {}
): Promise<string> {
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]

  return generateCompletion(messages, options)
}

// Function to estimate token count (rough estimate)
export function estimateTokens(text: string): number {
  // Rough estimate: 1 token ≈ 4 characters for English
  return Math.ceil(text.length / 4)
}

// Check if API key is configured
export function isOpenAIConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY)
}