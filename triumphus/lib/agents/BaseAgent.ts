/**
 * BaseAgent - Abstract base class for all AI agents
 * Handles common functionality: API calls, token tracking, error handling
 * Supports both OpenAI and Google Gemini APIs
 */

import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { db } from '@/lib/db'
import { getApiKey, getApiKeyAndProvider, trackTokenUsage, checkTokenLimit } from '@/lib/api-key-manager'
import { memoryManager, MemoryType, MemoryPriority } from './memory/AgentMemory'

export interface AgentConfig {
  name: string
  role: string
  model?: string
  temperature?: number
  maxTokens?: number
}

export interface AgentTask {
  id?: string
  projectId: string
  userId: string
  agentName: string
  type: string
  input: any
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'
  priority?: number
  createdAt: Date
  taskType?: string  // Legacy field for backwards compatibility
}

export interface AgentResult {
  success: boolean
  output: any
  tokensUsed: number
  error?: string
}

/**
 * BaseAgent - All agents inherit from this class
 */
export abstract class BaseAgent {
  protected name: string
  protected role: string
  protected model: string
  protected temperature: number
  protected maxTokens: number

  constructor(config: AgentConfig) {
    this.name = config.name
    this.role = config.role
    this.model = config.model || 'gpt-4'
    this.temperature = config.temperature || 0.7
    this.maxTokens = config.maxTokens || 2000
  }

  /**
   * Execute agent task - must be implemented by each agent
   */
  abstract execute(task: AgentTask): Promise<AgentResult>

  /**
   * Get the system prompt for this agent
   */
  protected abstract getSystemPrompt(): string

  /**
   * Get API provider for user
   */
  protected async getApiProvider(userId: string): Promise<'openai' | 'google' | 'ollama'> {
    // ALWAYS use environment DEFAULT_AI_PROVIDER setting
    // Ignore user preference to ensure consistent, fast performance
    const defaultProvider = process.env.DEFAULT_AI_PROVIDER as 'openai' | 'google' | 'ollama' | undefined

    // Prefer Google AI if configured (FREE and FAST)
    if (defaultProvider === 'google' && process.env.GOOGLE_AI_API_KEY) {
      return 'google'
    }

    if (defaultProvider === 'openai' && process.env.OPENAI_API_KEY) {
      return 'openai'
    }

    // Ollama only if explicitly requested AND available
    if (defaultProvider === 'ollama' && process.env.OLLAMA_BASE_URL) {
      return 'ollama'
    }

    // Auto-detect: prefer Google if OpenAI not configured
    if (process.env.GOOGLE_AI_API_KEY) {
      return 'google'
    }

    if (process.env.OPENAI_API_KEY) {
      return 'openai'
    }

    throw new Error('No AI provider configured. Set GOOGLE_AI_API_KEY or OPENAI_API_KEY in .env.local')
  }

  /**
   * Call AI API (OpenAI or Google Gemini) with token tracking and memory
   */
  protected async callAI(
    userId: string,
    messages: OpenAI.Chat.ChatCompletionMessageParam[],
    projectId?: string
  ): Promise<{ content: string; tokensUsed: number }> {
    // Check token limit
    const limitCheck = await checkTokenLimit(userId)
    if (!limitCheck.allowed) {
      throw new Error('Token limit exceeded')
    }

    // Get agent memory
    const memory = memoryManager.getAgentMemory(this.name, projectId)

    // Recall relevant memories for context
    const lastUserMessage = messages[messages.length - 1]
    const relevantMemories = await memory.recall(lastUserMessage.content, 3)

    // Add memory context to system message if memories found
    if (relevantMemories.length > 0) {
      const memoryContext = relevantMemories
        .map(m => `[Memory: ${m.reason}] ${JSON.stringify(m.memory.content)}`)
        .join('\n')

      // Find system message and append memory context
      const systemMsgIndex = messages.findIndex(m => m.role === 'system')
      if (systemMsgIndex >= 0) {
        messages[systemMsgIndex].content += `\n\nRelevant memories from past experiences:\n${memoryContext}`
      }
    }

    // Get API key AND provider (ensures they're always in sync)
    const { apiKey, provider } = await getApiKeyAndProvider(userId)
    console.log(`[${this.name}] Calling ${provider.toUpperCase()} API...`)

    try {
      let result: { content: string; tokensUsed: number }
      if (provider === 'ollama') {
        result = await this.callOllama(messages)
      } else if (provider === 'google') {
        result = await this.callGemini(apiKey, messages)
      } else {
        result = await this.callOpenAI(apiKey, messages)
      }

      // Store the interaction in memory
      if (projectId) {
        await memory.store(
          MemoryType.EPISODIC,
          {
            input: lastUserMessage.content,
            output: result.content,
            tokensUsed: result.tokensUsed,
            provider,
          },
          MemoryPriority.MEDIUM,
          {
            source: 'api_call',
            confidence: 0.9
          }
        )
      }

      return result
    } catch (error) {
      console.error(`[${this.name}] ${provider.toUpperCase()} API error:`, error)

      // Store failure in memory for learning
      if (projectId) {
        await memory.store(
          MemoryType.EPISODIC,
          {
            input: lastUserMessage.content,
            error: error instanceof Error ? error.message : 'Unknown error',
            provider,
          },
          MemoryPriority.HIGH,
          {
            source: 'api_error',
            confidence: 1.0
          }
        )
      }

      throw error
    }
  }

  /**
   * Learn from task execution results
   */
  protected async learnFromExecution(
    projectId: string,
    action: string,
    result: any,
    success: boolean,
    feedback?: string
  ): Promise<void> {
    const memory = memoryManager.getAgentMemory(this.name, projectId)
    await memory.learn({
      action,
      result,
      success,
      feedback
    })
  }

  /**
   * Remember important information
   */
  protected async remember(
    projectId: string,
    type: MemoryType,
    content: any,
    priority: MemoryPriority = MemoryPriority.MEDIUM
  ): Promise<string> {
    const memory = memoryManager.getAgentMemory(this.name, projectId)
    return memory.store(type, content, priority)
  }

  /**
   * Search memories for relevant information
   */
  protected async searchMemories(
    projectId: string,
    query: any,
    type?: MemoryType,
    limit: number = 5
  ): Promise<any[]> {
    const memory = memoryManager.getAgentMemory(this.name, projectId)
    const results = await memory.search(query, type, limit)
    return results.map(r => r.memory.content)
  }

  /**
   * Call OpenAI API
   */
  private async callOpenAI(
    apiKey: string,
    messages: OpenAI.Chat.ChatCompletionMessageParam[]
  ): Promise<{ content: string; tokensUsed: number }> {
    const openai = new OpenAI({ apiKey })

    const response = await openai.chat.completions.create({
      model: this.model,
      messages,
      temperature: this.temperature,
      max_tokens: this.maxTokens,
    })

    const content = response.choices[0]?.message?.content || ''
    const tokensUsed = response.usage?.total_tokens || 0

    console.log(`[${this.name}] OpenAI response received. Tokens used: ${tokensUsed}`)

    return { content, tokensUsed }
  }

  /**
   * Call Ollama (Local AI)
   */
  private async callOllama(
    messages: OpenAI.Chat.ChatCompletionMessageParam[]
  ): Promise<{ content: string; tokensUsed: number }> {
    const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'

    // Get configurable performance settings
    const timeoutMs = parseInt(process.env.OLLAMA_TIMEOUT_MS || '30000', 10) // 30s default
    const numCtx = parseInt(process.env.OLLAMA_NUM_CTX || '1024', 10) // Reduced for speed
    const numPredict = parseInt(process.env.OLLAMA_NUM_PREDICT || '600', 10) // Reduced for speed
    const numThread = parseInt(process.env.OLLAMA_NUM_THREAD || '4', 10)

    // Create abort controller for timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    // Get agent-specific model or use default
    const ollamaModel = this.getOllamaModel()

    // Convert OpenAI format to Ollama format
    const systemMessage = messages.find(m => m.role === 'system')?.content
    const conversationMessages = messages.filter(m => m.role !== 'system')

    // Build prompt with system message prepended
    let fullPrompt = ''
    if (systemMessage) {
      fullPrompt = `${typeof systemMessage === 'string' ? systemMessage : ''}\n\n`
    }

    // Add conversation history
    for (const msg of conversationMessages) {
      const content = typeof msg.content === 'string' ? msg.content : ''
      fullPrompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${content}\n\n`
    }

    fullPrompt += 'Assistant: '

    try {
      const response = await fetch(`${ollamaBaseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: ollamaModel,
          prompt: fullPrompt,
          stream: false,
          options: {
            temperature: this.temperature,
            num_ctx: numCtx,
            num_predict: numPredict,
            num_thread: numThread,
          },
        }),
      })

      clearTimeout(timeoutId) // Clear timeout on successful response

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Ollama API error: ${response.status} - ${errorText}`)
      }

      const data = await response.json()
      const content = data.response || ''

      // Estimate tokens (rough approximation)
      const estimatedTokens = Math.ceil((fullPrompt.length + content.length) / 4)

      console.log(`[${this.name}] Ollama (${ollamaModel}) response received. Estimated tokens: ${estimatedTokens}`)

      return { content, tokensUsed: estimatedTokens }
    } catch (error) {
      clearTimeout(timeoutId) // Clear timeout on error

      // Handle timeout specifically
      if (error instanceof Error && error.name === 'AbortError') {
        console.error(`[${this.name}] Ollama timeout after ${timeoutMs}ms`)
        throw new Error(`Ollama request timed out after ${timeoutMs / 1000}s. Try reducing OLLAMA_NUM_PREDICT or increasing OLLAMA_TIMEOUT_MS.`)
      }

      console.error(`[${this.name}] Ollama error:`, error)
      throw new Error(`Failed to call Ollama: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Get Ollama model for this agent
   */
  private getOllamaModel(): string {
    // Check for agent-specific model override in environment
    const agentModelKey = `OLLAMA_MODEL_${this.role.toUpperCase().replace(/\s+/g, '_')}`
    const agentModel = process.env[agentModelKey]

    if (agentModel) {
      return agentModel
    }

    // Map model names to Ollama equivalents
    const modelMap: Record<string, string> = {
      'gpt-4': process.env.OLLAMA_MODEL_LARGE || 'mistral:instruct',
      'gpt-4-turbo': process.env.OLLAMA_MODEL_LARGE || 'mistral:instruct',
      'gpt-3.5-turbo': process.env.OLLAMA_MODEL_SMALL || 'phi3.5:latest',
    }

    return modelMap[this.model] || process.env.OLLAMA_MODEL_DEFAULT || 'mistral:instruct'
  }

  /**
   * Call Google Gemini API
   */
  private async callGemini(
    apiKey: string,
    messages: OpenAI.Chat.ChatCompletionMessageParam[]
  ): Promise<{ content: string; tokensUsed: number }> {
    const genAI = new GoogleGenerativeAI(apiKey)

    // Map model names (OpenAI to Gemini)
    // Use actual available model names from v1 API
    const modelMap: Record<string, string> = {
      'gpt-4': 'gemini-2.5-pro',
      'gpt-4-turbo': 'gemini-2.5-pro',
      'gpt-3.5-turbo': 'gemini-2.5-flash',
    }
    const geminiModel = modelMap[this.model] || 'gemini-2.5-flash'

    const model = genAI.getGenerativeModel({
      model: geminiModel,
      generationConfig: {
        temperature: this.temperature,
        maxOutputTokens: this.maxTokens,
      },
    })

    // Convert OpenAI format to Gemini format
    const systemMessage = messages.find(m => m.role === 'system')?.content
    const userMessages = messages.filter(m => m.role !== 'system')

    // Build conversation history for Gemini
    const parts = userMessages.map(msg => {
      const role = msg.role === 'assistant' ? 'model' : 'user'
      const content = typeof msg.content === 'string' ? msg.content : ''
      return { role, parts: [{ text: content }] }
    })

    // If there's a system message, prepend it to the first user message
    if (systemMessage && parts.length > 0 && parts[0].role === 'user') {
      const systemText = typeof systemMessage === 'string' ? systemMessage : ''
      parts[0].parts[0].text = `${systemText}\n\n${parts[0].parts[0].text}`
    }

    // Prepare chat history - Gemini requires first message to be from 'user'
    let history = parts.slice(0, -1)

    // Filter out leading 'model' messages to ensure first message is 'user'
    while (history.length > 0 && history[0].role === 'model') {
      history = history.slice(1)
    }

    // Start chat with history
    const chat = model.startChat({
      history: history,
    })

    // Send the last message
    const lastMessage = parts[parts.length - 1]
    const result = await chat.sendMessage(lastMessage.parts[0].text)
    const response = await result.response

    const content = response.text()

    // Estimate tokens (Gemini doesn't provide exact token count in response)
    // Rough estimation: 1 token ≈ 4 characters
    const estimatedTokens = Math.ceil((content.length + parts.reduce((sum, p) => sum + p.parts[0].text.length, 0)) / 4)

    console.log(`[${this.name}] Gemini response received. Estimated tokens: ${estimatedTokens}`)

    return { content, tokensUsed: estimatedTokens }
  }

  /**
   * Parse JSON response from AI with error handling
   */
  protected parseJSON<T>(content: string, fallback: T): T {
    try {
      // Try to extract JSON from markdown code blocks (with or without 'json' label)
      const jsonMatchWithLabel = content.match(/```json\s*([\s\S]*?)\s*```/)
      if (jsonMatchWithLabel) {
        return JSON.parse(jsonMatchWithLabel[1].trim())
      }

      // Try without language label
      const jsonMatchNoLabel = content.match(/```\s*([\s\S]*?)\s*```/)
      if (jsonMatchNoLabel) {
        const extracted = jsonMatchNoLabel[1].trim()
        // Check if it looks like JSON
        if (extracted.startsWith('{') || extracted.startsWith('[')) {
          return JSON.parse(extracted)
        }
      }

      // Try direct parse
      return JSON.parse(content.trim())
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error(`[${this.name}] Failed to parse JSON:`, error)
        console.error('Content:', content.substring(0, 500))
      }
      return fallback
    }
  }

  /**
   * Create or update agent record in database
   */
  protected async updateAgentStatus(
    projectId: string,
    status: 'IDLE' | 'WORKING' | 'COMPLETED' | 'ERROR',
    progress?: number
  ): Promise<void> {
    try {
      // Find or create agent for this project
      const existingAgent = await db.agent.findFirst({
        where: {
          projectId,
          name: this.name,
        },
      })

      if (existingAgent) {
        await db.agent.update({
          where: { id: existingAgent.id },
          data: {
            status,
            lastActive: new Date(),
          },
        })
      } else {
        await db.agent.create({
          data: {
            projectId,
            name: this.name,
            role: this.role,
            description: `${this.role} agent`,
            status,
          },
        })
      }
    } catch (error) {
      console.error(`[${this.name}] Failed to update agent status:`, error)
    }
  }

  /**
   * Create task record in database
   */
  protected async createTask(
    projectId: string,
    taskType: string,
    description: string
  ): Promise<string> {
    const task = await db.task.create({
      data: {
        projectId,
        title: taskType,
        description,
        status: 'queued',
        priority: 'medium',
      },
    })
    return task.id
  }

  /**
   * Update task status
   */
  protected async updateTaskStatus(
    taskId: string,
    status: 'QUEUED' | 'RUNNING' | 'NEEDS_REVIEW' | 'COMPLETED' | 'FAILED',
    result?: any
  ): Promise<void> {
    await db.task.update({
      where: { id: taskId },
      data: {
        status: status.toLowerCase(),
        resultData: result || undefined,
        completedAt: status === 'COMPLETED' ? new Date() : undefined,
      },
    })
  }

  /**
   * Save output to database
   */
  protected async saveOutput(
    projectId: string,
    type: string,
    title: string,
    content: any
  ): Promise<string> {
    // Find agent for this project
    const agent = await db.agent.findFirst({
      where: {
        projectId,
        name: this.name,
      },
    })

    if (!agent) {
      throw new Error(`Agent ${this.name} not found for project ${projectId}`)
    }

    const output = await db.output.create({
      data: {
        projectId,
        agentId: agent.id,
        type,
        title,
        description: `${type} generated by ${this.name}`,
        content: JSON.stringify(content),
        version: 1,
        status: 'draft',
      },
    })
    return output.id
  }

  /**
   * Log to audit trail
   */
  protected async auditLog(
    userId: string,
    projectId: string,
    action: string,
    details: any
  ): Promise<void> {
    try {
      // Find agent for this project
      const agent = await db.agent.findFirst({
        where: {
          projectId,
          name: this.name,
        },
      })

      await db.auditLogEntry.create({
        data: {
          projectId,
          agentId: agent?.id,
          agentName: this.name,
          action,
          details: JSON.stringify(details),
          type: 'info',
        },
      })
    } catch (error) {
      console.error(`[${this.name}] Failed to create audit log:`, error)
    }
  }
}
