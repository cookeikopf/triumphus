// API Error Handling Utilities
// Standardized error responses and error handling

import { NextResponse } from 'next/server'
import { ZodError, type ZodSchema } from 'zod'
import { Prisma } from '@prisma/client'

// ============================================================================
// ERROR TYPES
// ============================================================================

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: any
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(400, message, 'VALIDATION_ERROR', details)
    this.name = 'ValidationError'
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(401, message, 'AUTHENTICATION_ERROR')
    this.name = 'AuthenticationError'
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(403, message, 'AUTHORIZATION_ERROR')
    this.name = 'AuthorizationError'
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(404, `${resource} not found`, 'NOT_FOUND')
    this.name = 'NotFoundError'
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message, 'CONFLICT_ERROR')
    this.name = 'ConflictError'
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded') {
    super(429, message, 'RATE_LIMIT_ERROR')
    this.name = 'RateLimitError'
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(500, message, 'INTERNAL_SERVER_ERROR')
    this.name = 'InternalServerError'
  }
}

// ============================================================================
// ERROR RESPONSE FORMATTER
// ============================================================================

interface ErrorResponse {
  error: {
    message: string
    code?: string
    details?: any
    timestamp: string
  }
}

export function formatErrorResponse(
  message: string,
  code?: string,
  details?: any
): ErrorResponse {
  return {
    error: {
      message,
      code,
      details,
      timestamp: new Date().toISOString(),
    },
  }
}

// ============================================================================
// ERROR HANDLER (Main handler for all API routes)
// ============================================================================

export function handleApiError(error: unknown): NextResponse<ErrorResponse> {
  console.error('API Error:', error)

  // Zod Validation Error
  if (error instanceof ZodError) {
    return NextResponse.json(
      formatErrorResponse(
        'Validation failed',
        'VALIDATION_ERROR',
        error.flatten().fieldErrors
      ),
      { status: 400 }
    )
  }

  // Prisma Errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (error.code === 'P2002') {
      return NextResponse.json(
        formatErrorResponse(
          'A record with this value already exists',
          'CONFLICT_ERROR',
          { field: (error.meta?.target as string[])?.join(', ') }
        ),
        { status: 409 }
      )
    }

    // Foreign key constraint violation
    if (error.code === 'P2003') {
      return NextResponse.json(
        formatErrorResponse(
          'Referenced record does not exist',
          'VALIDATION_ERROR',
          { field: error.meta?.field_name }
        ),
        { status: 400 }
      )
    }

    // Record not found
    if (error.code === 'P2025') {
      return NextResponse.json(
        formatErrorResponse('Record not found', 'NOT_FOUND'),
        { status: 404 }
      )
    }
  }

  // Prisma Validation Error
  if (error instanceof Prisma.PrismaClientValidationError) {
    return NextResponse.json(
      formatErrorResponse('Invalid data provided', 'VALIDATION_ERROR'),
      { status: 400 }
    )
  }

  // Custom App Errors
  if (error instanceof AppError) {
    return NextResponse.json(
      formatErrorResponse(error.message, error.code, error.details),
      { status: error.statusCode }
    )
  }

  // Generic Error
  if (error instanceof Error) {
    // Don't expose internal error messages in production
    const message =
      process.env.NODE_ENV === 'development'
        ? error.message
        : 'Internal server error'

    return NextResponse.json(
      formatErrorResponse(message, 'INTERNAL_SERVER_ERROR'),
      { status: 500 }
    )
  }

  // Unknown error
  return NextResponse.json(
    formatErrorResponse('An unexpected error occurred', 'UNKNOWN_ERROR'),
    { status: 500 }
  )
}

// ============================================================================
// SUCCESS RESPONSE HELPER
// ============================================================================

export function successResponse<T>(
  data: T,
  message?: string,
  metadata?: Record<string, any>
) {
  return NextResponse.json({
    success: true,
    data,
    message,
    metadata,
    timestamp: new Date().toISOString(),
  })
}

// ============================================================================
// ASYNC HANDLER WRAPPER
// ============================================================================

type AsyncHandler = (
  request: Request,
  context?: any
) => Promise<NextResponse | Response>

/**
 * Wraps an async API route handler with error handling
 * Usage:
 *
 * export const GET = withErrorHandler(async (request) => {
 *   // Your route logic here
 *   return successResponse({ data: 'hello' })
 * })
 */
export function withErrorHandler(handler: AsyncHandler): AsyncHandler {
  return async (request: Request, context?: any) => {
    try {
      return await handler(request, context)
    } catch (error) {
      return handleApiError(error)
    }
  }
}

// ============================================================================
// VALIDATION HELPER
// ============================================================================

/**
 * Validates request body against a Zod schema
 * Throws ValidationError if validation fails
 */
export async function validateRequest<T>(
  request: Request,
  schema: ZodSchema<T>
): Promise<T> {
  try {
    const body = await request.json()
    return schema.parse(body)
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError('Invalid request data', error.flatten().fieldErrors)
    }
    throw error
  }
}

/**
 * Validates query parameters against a Zod schema
 */
export function validateQuery<T>(
  searchParams: URLSearchParams,
  schema: ZodSchema<T>
): T {
  const query = Object.fromEntries(searchParams.entries())
  return schema.parse(query)
}

// ============================================================================
// RATE LIMIT CHECKER (Placeholder for future implementation)
// ============================================================================

/**
 * Check rate limit for user/IP
 * TODO: Implement with Upstash Redis
 */
export async function checkRateLimit(
  identifier: string,
  limit: number = 60,
  window: number = 60
): Promise<boolean> {
  // Placeholder - always returns true
  // Implement with Upstash Redis when ENABLE_RATE_LIMITING=true
  return true
}
