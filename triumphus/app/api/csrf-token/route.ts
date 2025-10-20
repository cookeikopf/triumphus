/**
 * CSRF Token API Endpoint
 *
 * Provides CSRF tokens to authenticated clients
 * GET /api/csrf-token
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateCsrfToken, setCsrfTokenCookie } from '@/lib/security/csrf';

export async function GET(request: NextRequest) {
  // CSRF tokens are needed BEFORE authentication, so this endpoint
  // should be accessible to unauthenticated users without blocking on session checks

  // Generate new token immediately (no session check needed)
  const token = generateCsrfToken();

  // Create response with token in cookie
  const response = NextResponse.json({
    token,
    expiresIn: 86400, // 24 hours in seconds
  });

  // Set the cookie
  setCsrfTokenCookie(response, token);

  return response;
}
