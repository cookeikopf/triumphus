/**
 * CSRF Protection Middleware
 *
 * Implements double-submit cookie pattern for CSRF protection
 * All mutating requests must include a valid CSRF token
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import crypto from 'crypto';

const CSRF_TOKEN_LENGTH = 32;
const CSRF_COOKIE_NAME = 'csrf-token';
const CSRF_HEADER_NAME = 'x-csrf-token';

/**
 * Generate a new CSRF token
 */
export function generateCsrfToken(): string {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

/**
 * Verify CSRF token from request
 */
export function verifyCsrfToken(request: NextRequest): boolean {
  // Get token from cookie
  const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;

  // Get token from header
  const headerToken = request.headers.get(CSRF_HEADER_NAME);

  // Both must exist and match
  if (!cookieToken || !headerToken) {
    return false;
  }

  // Use timing-safe comparison
  return crypto.timingSafeEqual(
    Buffer.from(cookieToken),
    Buffer.from(headerToken)
  );
}

/**
 * CSRF protection middleware for API routes
 * Use this on all POST, PUT, PATCH, DELETE endpoints
 */
export async function withCsrfProtection(
  request: NextRequest,
  handler: (request: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  // Only check mutating methods
  const method = request.method;
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return handler(request);
  }

  // Skip CSRF check for webhook endpoints (they use signature verification)
  const path = request.nextUrl.pathname;
  if (path.includes('/webhooks/')) {
    return handler(request);
  }

  // Verify CSRF token
  const isValid = verifyCsrfToken(request);

  if (!isValid) {
    return NextResponse.json(
      {
        error: 'Invalid or missing CSRF token',
        code: 'CSRF_TOKEN_INVALID'
      },
      { status: 403 }
    );
  }

  // Token is valid, proceed with handler
  return handler(request);
}

/**
 * Get or create CSRF token for the current session
 */
export async function getCsrfToken(request: NextRequest): Promise<string> {
  // Check if token exists in cookie
  const existingToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;

  if (existingToken) {
    return existingToken;
  }

  // Generate new token
  return generateCsrfToken();
}

/**
 * Set CSRF token in response cookie
 */
export function setCsrfTokenCookie(
  response: NextResponse,
  token: string
): NextResponse {
  response.cookies.set(CSRF_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  });

  return response;
}

/**
 * Helper to create authenticated and CSRF-protected endpoint
 */
export async function withAuth<T>(
  request: NextRequest,
  handler: (request: NextRequest, session: any) => Promise<T>
): Promise<NextResponse | T> {
  // Check authentication
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json(
      { error: 'Unauthorized', code: 'AUTH_REQUIRED' },
      { status: 401 }
    );
  }

  // Check CSRF for mutating operations
  const method = request.method;
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const path = request.nextUrl.pathname;
    if (!path.includes('/webhooks/')) {
      const isValid = verifyCsrfToken(request);

      if (!isValid) {
        return NextResponse.json(
          { error: 'Invalid or missing CSRF token', code: 'CSRF_TOKEN_INVALID' },
          { status: 403 }
        );
      }
    }
  }

  // Both auth and CSRF passed, call handler
  return handler(request, session);
}

/**
 * Export constants for client-side usage
 */
export const CSRF_CONFIG = {
  cookieName: CSRF_COOKIE_NAME,
  headerName: CSRF_HEADER_NAME,
} as const;
