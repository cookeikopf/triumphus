/**
 * User Settings API
 * Manage user API keys and preferences
 */

import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/security/csrf'
import { withRateLimit } from '@/lib/rate-limiting/upstash'
import {
  getApiKeyStatus,
  saveUserApiKey,
  removeUserApiKey,
  validateApiKey,
} from '@/lib/api-key-manager'
import { updateUserSettingsSchema, handleValidationError } from '@/lib/validation/schemas'
import { z } from 'zod'

// Additional settings schema for API key management
const apiKeySettingsSchema = updateUserSettingsSchema.extend({
  apiKey: z.string().min(20).optional(),
  useOwnApiKey: z.boolean().optional(),
  apiProvider: z.enum(['openai', 'google']).optional(),
  action: z.enum(['save', 'remove', 'test']).optional(),
})

/**
 * GET /api/user/settings
 * Get current user settings and API key status
 */
export async function GET(request: NextRequest) {
  try {
    const response = await withAuth(request, async (req, session) => {
      // Apply rate limiting for API calls (100 req/min)
      const rateLimitError = await withRateLimit(req, 'api', session.user.id)
      if (rateLimitError) return rateLimitError

      const status = await getApiKeyStatus(session.user.id)

      return NextResponse.json({
        success: true,
        data: status,
      })
    })
    return response
  } catch (error) {
    console.error('Settings GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/user/settings
 * Update user settings and API key (with CSRF protection)
 */
export async function PATCH(request: NextRequest) {
  try {
    const response = await withAuth(request, async (req, session) => {
      // Apply rate limiting for API calls (100 req/min)
      const rateLimitError = await withRateLimit(req, 'api', session.user.id)
      if (rateLimitError) return rateLimitError

      const body = await req.json()
      const validated = apiKeySettingsSchema.parse(body)

      // Test API key
      if (validated.action === 'test' && validated.apiKey) {
        const validation = await validateApiKey(validated.apiKey)
        return NextResponse.json({
          success: validation.valid,
          error: validation.error,
        })
      }

      // Remove API key
      if (validated.action === 'remove') {
        await removeUserApiKey(session.user.id)
        return NextResponse.json({
          success: true,
          message: 'API key removed successfully',
        })
      }

      // Save API key
      if (validated.apiKey) {
        // Validate the key first
        const validation = await validateApiKey(validated.apiKey)
        if (!validation.valid) {
          return NextResponse.json(
            {
              success: false,
              error: validation.error || 'Invalid API key',
            },
            { status: 400 }
          )
        }

        await saveUserApiKey(
          session.user.id,
          validated.apiKey,
          validated.useOwnApiKey ?? true
        )

        return NextResponse.json({
          success: true,
          message: 'API key saved successfully',
        })
      }

      // Update useOwnApiKey toggle or apiProvider
      if (validated.useOwnApiKey !== undefined || validated.apiProvider !== undefined) {
        const { db } = await import('@/lib/db')
        const updateData: any = {}

        if (validated.useOwnApiKey !== undefined) {
          updateData.useOwnApiKey = validated.useOwnApiKey
        }
        if (validated.apiProvider !== undefined) {
          updateData.apiProvider = validated.apiProvider
        }

        await db.user.update({
          where: { id: session.user.id },
          data: updateData,
        })

        return NextResponse.json({
          success: true,
          message: 'Settings updated successfully',
        })
      }

      return NextResponse.json(
        { error: 'No valid action specified' },
        { status: 400 }
      )
    })
    return response
  } catch (error) {
    return handleValidationError(error)
  }
}
