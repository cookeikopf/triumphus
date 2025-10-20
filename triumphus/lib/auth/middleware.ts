/**
 * Auth Middleware
 * Helper functions for protecting API routes and server components
 */

import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Get current user session from Next.js API route
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  return session?.user
}

/**
 * Require authentication for API routes
 * Usage: const user = await requireAuth()
 */
export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user || !user.id) {
    throw new Error('Unauthorized')
  }

  return user
}

/**
 * Middleware wrapper for API routes that require authentication
 * Usage:
 * export async function GET(request: Request) {
 *   return withAuth(request, async (user) => {
 *     // Your authenticated API logic here
 *     return NextResponse.json({ user })
 *   })
 * }
 */
export async function withAuth(
  request: NextRequest,
  handler: (user: { id: string; email: string; name?: string }) => Promise<NextResponse>
) {
  try {
    const user = await requireAuth()
    return await handler(user as any)
  } catch (error) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }
}

/**
 * Check if user has access to a specific project
 */
export async function requireProjectAccess(projectId: string) {
  const user = await requireAuth()

  const { db } = await import('@/lib/db')

  const project = await db.project.findFirst({
    where: {
      id: projectId,
      userId: user.id,
    },
  })

  if (!project) {
    throw new Error('Project not found or access denied')
  }

  return { user, project }
}

/**
 * Wrapper for project-specific API routes
 */
export async function withProjectAuth(
  request: NextRequest,
  projectId: string,
  handler: (user: any, project: any) => Promise<NextResponse>
) {
  try {
    const { user, project } = await requireProjectAccess(projectId)
    return await handler(user, project)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Access denied'
    const status = message.includes('not found') ? 404 : 403
    return NextResponse.json({ error: message }, { status })
  }
}
