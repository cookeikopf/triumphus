// Authentication Helpers
// Utilities for checking auth, getting user, etc.

import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth/config'
import { AuthenticationError, AuthorizationError } from '@/lib/api/errors'
import { db } from '@/lib/db'
import type { User, Project } from '@prisma/client'

// ============================================================================
// SESSION HELPERS
// ============================================================================

/**
 * Get the current user session
 * Returns null if not authenticated
 */
export async function getSession() {
  return await getServerSession(authOptions)
}

/**
 * Get the current authenticated user
 * Returns null if not authenticated
 */
export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession()

  if (!session?.user?.id) {
    return null
  }

  try {
    const user = await db.user.findUnique({
      where: { id: session.user.id },
    })
    return user
  } catch (error) {
    console.error('Error fetching current user:', error)
    return null
  }
}

/**
 * Get the current authenticated user, or throw an error
 * Use this for protected routes
 */
export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser()

  if (!user) {
    throw new AuthenticationError('You must be signed in to access this resource')
  }

  return user
}

// ============================================================================
// AUTHORIZATION HELPERS
// ============================================================================

/**
 * Check if user owns a project
 */
export async function userOwnsProject(userId: string, projectId: string): Promise<boolean> {
  const project = await db.project.findFirst({
    where: {
      id: projectId,
      userId: userId,
    },
  })

  return !!project
}

/**
 * Require user to own a project, or throw an error
 */
export async function requireProjectOwnership(projectId: string): Promise<Project> {
  const user = await requireAuth()

  const project = await db.project.findFirst({
    where: {
      id: projectId,
      userId: user.id,
    },
  })

  if (!project) {
    throw new AuthorizationError('You do not have access to this project')
  }

  return project
}

/**
 * Check if user has reached their project limit
 */
export async function canCreateProject(userId: string): Promise<boolean> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      projects: {
        where: {
          status: {
            in: ['processing', 'building'],
          },
        },
      },
    },
  })

  if (!user) {
    return false
  }

  // Check against user's project limit
  return user.projects.length < user.projectsLimit
}

/**
 * Check if user has tokens remaining
 */
export async function hasTokensRemaining(userId: string): Promise<boolean> {
  const user = await db.user.findUnique({
    where: { id: userId },
  })

  if (!user) {
    return false
  }

  return user.tokensUsed < user.tokensLimit
}

/**
 * Increment user's token usage
 */
export async function incrementTokenUsage(userId: string, tokens: number): Promise<void> {
  await db.user.update({
    where: { id: userId },
    data: {
      tokensUsed: {
        increment: tokens,
      },
    },
  })
}

// ============================================================================
// SUBSCRIPTION HELPERS
// ============================================================================

/**
 * Check if user has an active subscription
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const user = await db.user.findUnique({
    where: { id: userId },
  })

  if (!user) {
    return false
  }

  return user.subscriptionStatus === 'active' || user.subscriptionStatus === 'trial'
}

/**
 * Get user's subscription tier
 */
export async function getSubscriptionTier(userId: string): Promise<string | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
  })

  return user?.subscriptionTier || null
}

// ============================================================================
// API ROUTE MIDDLEWARE
// ============================================================================

/**
 * Middleware wrapper for API routes that require authentication
 * Usage:
 *
 * export const GET = withAuth(async (request, { user }) => {
 *   // user is guaranteed to be authenticated here
 *   return successResponse({ user })
 * })
 */
type AuthenticatedHandler = (
  request: Request,
  context: { user: User; params?: any }
) => Promise<Response>

export function withAuth(handler: AuthenticatedHandler) {
  return async (request: Request, { params }: any = {}) => {
    const user = await getCurrentUser()

    if (!user) {
      throw new AuthenticationError()
    }

    return handler(request, { user, params })
  }
}

/**
 * Middleware wrapper for API routes that require project ownership
 * Extracts projectId from request body or query params
 */
export function withProjectAuth(handler: AuthenticatedHandler) {
  return async (request: Request, { params }: any = {}) => {
    const user = await getCurrentUser()

    if (!user) {
      throw new AuthenticationError()
    }

    // Try to get projectId from params, body, or query
    let projectId: string | undefined

    if (params?.projectId) {
      projectId = params.projectId
    } else if (request.method !== 'GET') {
      try {
        const body = await request.json()
        projectId = body.projectId
      } catch {
        // Body might not be JSON
      }
    } else {
      const url = new URL(request.url)
      projectId = url.searchParams.get('projectId') || undefined
    }

    if (!projectId) {
      throw new AuthorizationError('Project ID is required')
    }

    const hasAccess = await userOwnsProject(user.id, projectId)

    if (!hasAccess) {
      throw new AuthorizationError('You do not have access to this project')
    }

    return handler(request, { user, params })
  }
}
