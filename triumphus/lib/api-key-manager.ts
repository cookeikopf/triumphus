/**
 * API Key Manager
 * Handles dual API system: platform API with limits OR user's own OpenAI key
 */

import { db } from '@/lib/db'
import crypto from 'crypto'

// Encryption settings
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-key-please-change-in-production-must-be-32-chars!!'
const ALGORITHM = 'aes-256-cbc'
const IV_LENGTH = 16

/**
 * Encrypt a string (for storing API keys)
 */
export function encryptApiKey(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv)
  let encrypted = cipher.update(text)
  encrypted = Buffer.concat([encrypted, cipher.final()])
  return iv.toString('hex') + ':' + encrypted.toString('hex')
}

/**
 * Decrypt a string (for retrieving API keys)
 */
export function decryptApiKey(text: string): string {
  const parts = text.split(':')
  const iv = Buffer.from(parts.shift()!, 'hex')
  const encryptedText = Buffer.from(parts.join(':'), 'hex')
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv)
  let decrypted = decipher.update(encryptedText)
  decrypted = Buffer.concat([decrypted, decipher.final()])
  return decrypted.toString()
}

/**
 * Get the appropriate API key for a user (OpenAI or Google)
 * Returns platform key or user's own key based on preference and provider
 */
export async function getApiKey(userId: string): Promise<string> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      useOwnApiKey: true,
      userApiKey: true,
      apiProvider: true,
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  // User wants to use their own API key
  if (user.useOwnApiKey && user.userApiKey) {
    try {
      return decryptApiKey(user.userApiKey)
    } catch (error) {
      throw new Error('Failed to decrypt user API key')
    }
  }

  // Determine provider: user preference > DEFAULT_AI_PROVIDER > auto-detect > openai
  let provider = user.apiProvider

  if (!provider) {
    // Use environment default if set
    const defaultProvider = process.env.DEFAULT_AI_PROVIDER as 'openai' | 'google' | undefined
    if (defaultProvider === 'google' && process.env.GOOGLE_AI_API_KEY) {
      provider = 'google'
    } else if (defaultProvider === 'openai' && process.env.OPENAI_API_KEY) {
      provider = 'openai'
    } else if (!process.env.OPENAI_API_KEY && process.env.GOOGLE_AI_API_KEY) {
      // Auto-detect: use Google if OpenAI not configured
      provider = 'google'
    } else {
      provider = 'openai' // Default fallback
    }
  }

  if (provider === 'google') {
    const googleKey = process.env.GOOGLE_AI_API_KEY
    if (!googleKey) {
      // Fallback to OpenAI if Google not configured
      const openaiKey = process.env.OPENAI_API_KEY
      if (!openaiKey) {
        throw new Error('No AI provider configured. Set either GOOGLE_AI_API_KEY or OPENAI_API_KEY')
      }
      return openaiKey
    }
    return googleKey
  } else {
    const openaiKey = process.env.OPENAI_API_KEY
    if (!openaiKey) {
      // Fallback to Google if OpenAI not configured
      const googleKey = process.env.GOOGLE_AI_API_KEY
      if (!googleKey) {
        throw new Error('No AI provider configured. Set either OPENAI_API_KEY or GOOGLE_AI_API_KEY')
      }
      return googleKey
    }
    return openaiKey
  }
}

/**
 * Get API key AND provider for a user
 * This ensures the key and provider are always in sync
 * Returns the actual provider being used (may differ from preference due to fallback logic)
 */
export async function getApiKeyAndProvider(userId: string): Promise<{
  apiKey: string
  provider: 'openai' | 'google' | 'ollama'
}> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      useOwnApiKey: true,
      userApiKey: true,
      apiProvider: true,
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  // User wants to use their own API key
  if (user.useOwnApiKey && user.userApiKey) {
    try {
      const apiKey = decryptApiKey(user.userApiKey)
      // Assume user's own key is for the provider they specified, default to OpenAI
      const provider = user.apiProvider || 'openai'
      return { apiKey, provider: provider as 'openai' | 'google' }
    } catch (error) {
      throw new Error('Failed to decrypt user API key')
    }
  }

  // Determine provider: user preference > DEFAULT_AI_PROVIDER > auto-detect
  let preferredProvider = user.apiProvider

  if (!preferredProvider) {
    // Use environment default if set
    const defaultProvider = process.env.DEFAULT_AI_PROVIDER as 'openai' | 'google' | 'ollama' | undefined

    // Check for Ollama first (local testing)
    if (defaultProvider === 'ollama' || process.env.OLLAMA_BASE_URL) {
      preferredProvider = 'ollama'
    } else if (defaultProvider === 'google' && process.env.GOOGLE_AI_API_KEY) {
      preferredProvider = 'google'
    } else if (defaultProvider === 'openai' && process.env.OPENAI_API_KEY) {
      preferredProvider = 'openai'
    } else if (!process.env.OPENAI_API_KEY && process.env.GOOGLE_AI_API_KEY) {
      // Auto-detect: use Google if OpenAI not configured
      preferredProvider = 'google'
    } else {
      preferredProvider = 'openai' // Default fallback
    }
  }

  // Try preferred provider, with fallback
  if (preferredProvider === 'ollama') {
    // Ollama doesn't need an API key - it's local
    return { apiKey: 'local', provider: 'ollama' }
  } else if (preferredProvider === 'google') {
    const googleKey = process.env.GOOGLE_AI_API_KEY
    if (googleKey) {
      return { apiKey: googleKey, provider: 'google' }
    }
    // Fallback to OpenAI if Google not configured
    const openaiKey = process.env.OPENAI_API_KEY
    if (openaiKey) {
      return { apiKey: openaiKey, provider: 'openai' }
    }
    // Fallback to Ollama if neither configured
    if (process.env.OLLAMA_BASE_URL || process.env.DEFAULT_AI_PROVIDER === 'ollama') {
      return { apiKey: 'local', provider: 'ollama' }
    }
    throw new Error('No AI provider configured. Set GOOGLE_AI_API_KEY, OPENAI_API_KEY, or use Ollama')
  } else {
    const openaiKey = process.env.OPENAI_API_KEY
    if (openaiKey) {
      return { apiKey: openaiKey, provider: 'openai' }
    }
    // Fallback to Google if OpenAI not configured
    const googleKey = process.env.GOOGLE_AI_API_KEY
    if (googleKey) {
      return { apiKey: googleKey, provider: 'google' }
    }
    // Fallback to Ollama if neither configured
    if (process.env.OLLAMA_BASE_URL || process.env.DEFAULT_AI_PROVIDER === 'ollama') {
      return { apiKey: 'local', provider: 'ollama' }
    }
    throw new Error('No AI provider configured. Set OPENAI_API_KEY, GOOGLE_AI_API_KEY, or use Ollama')
  }
}

/**
 * Check if user has exceeded their token limit (for platform API only)
 */
export async function checkTokenLimit(userId: string): Promise<{
  allowed: boolean
  tokensUsed: number
  tokensLimit: number
  remaining: number
}> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      useOwnApiKey: true,
      platformTokensUsed: true,
      platformTokensLimit: true,
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  // If using own API key, no limits
  if (user.useOwnApiKey) {
    return {
      allowed: true,
      tokensUsed: 0,
      tokensLimit: -1, // Unlimited
      remaining: -1,
    }
  }

  // Check platform API limits
  const tokensUsed = user.platformTokensUsed
  const tokensLimit = user.platformTokensLimit
  const remaining = tokensLimit - tokensUsed

  return {
    allowed: remaining > 0,
    tokensUsed,
    tokensLimit,
    remaining,
  }
}

/**
 * Track token usage (for platform API only)
 */
export async function trackTokenUsage(userId: string, tokensUsed: number): Promise<void> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { useOwnApiKey: true },
  })

  if (!user) {
    throw new Error('User not found')
  }

  // Only track usage for platform API
  if (!user.useOwnApiKey) {
    await db.user.update({
      where: { id: userId },
      data: {
        platformTokensUsed: {
          increment: tokensUsed,
        },
        tokensUsed: {
          increment: tokensUsed, // Also update legacy field
        },
      },
    })
  }
}

/**
 * Validate an API key by making a test request
 */
export async function validateApiKey(
  apiKey: string,
  provider: 'openai' | 'google' = 'openai'
): Promise<{
  valid: boolean
  error?: string
}> {
  try {
    if (provider === 'google') {
      // Validate Google AI API key
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
        {
          method: 'GET',
        }
      )

      if (response.ok) {
        return { valid: true }
      } else {
        const error = await response.json()
        return {
          valid: false,
          error: error.error?.message || 'Invalid Google AI API key',
        }
      }
    } else {
      // Validate OpenAI API key
      const response = await fetch('https://api.openai.com/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      })

      if (response.ok) {
        return { valid: true }
      } else {
        const error = await response.json()
        return {
          valid: false,
          error: error.error?.message || 'Invalid OpenAI API key',
        }
      }
    }
  } catch (error) {
    return {
      valid: false,
      error: 'Failed to validate API key',
    }
  }
}

/**
 * Save user's API key (encrypted)
 */
export async function saveUserApiKey(
  userId: string,
  apiKey: string,
  useOwnKey: boolean
): Promise<void> {
  const encryptedKey = encryptApiKey(apiKey)

  await db.user.update({
    where: { id: userId },
    data: {
      userApiKey: encryptedKey,
      useOwnApiKey: useOwnKey,
    },
  })
}

/**
 * Remove user's API key
 */
export async function removeUserApiKey(userId: string): Promise<void> {
  await db.user.update({
    where: { id: userId },
    data: {
      userApiKey: null,
      useOwnApiKey: false,
    },
  })
}

/**
 * Get user's API key status (without exposing the actual key)
 */
export async function getApiKeyStatus(userId: string): Promise<{
  hasOwnKey: boolean
  useOwnKey: boolean
  apiProvider: string
  platformTokensUsed: number
  platformTokensLimit: number
  platformTokensRemaining: number
}> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      userApiKey: true,
      useOwnApiKey: true,
      apiProvider: true,
      platformTokensUsed: true,
      platformTokensLimit: true,
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  return {
    hasOwnKey: !!user.userApiKey,
    useOwnKey: user.useOwnApiKey,
    apiProvider: user.apiProvider,
    platformTokensUsed: user.platformTokensUsed,
    platformTokensLimit: user.platformTokensLimit,
    platformTokensRemaining: user.platformTokensLimit - user.platformTokensUsed,
  }
}
