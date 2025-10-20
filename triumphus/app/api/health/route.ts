/**
 * Health Check Endpoint
 *
 * Provides health status of the application and its dependencies.
 * Used for monitoring, load balancers, and debugging.
 *
 * GET /api/health - Simple health check (200 OK if app is running)
 * GET /api/health?detailed=true - Detailed health check with service status
 */

import { NextRequest, NextResponse } from 'next/server';
import { db as prisma } from '@/lib/db';
import { checkRedisHealth, isRedisConfigured } from '@/lib/rate-limit';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  services?: ServiceHealth;
}

interface ServiceHealth {
  database: ServiceStatus;
  redis: ServiceStatus;
  email: ServiceStatus;
  ai: ServiceStatus;
}

interface ServiceStatus {
  status: 'healthy' | 'degraded' | 'unhealthy' | 'not_configured';
  message?: string;
  responseTime?: number;
}

/**
 * Simple health check
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const url = new URL(request.url);
  const detailed = url.searchParams.get('detailed') === 'true';

  try {
    const startTime = Date.now();

    // Basic health response
    const health: HealthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.NEXT_PUBLIC_APP_VERSION || 'dev',
    };

    // Detailed health check if requested
    if (detailed) {
      health.services = await checkServices();

      // Determine overall status based on services
      const serviceStatuses = Object.values(health.services).map(s => s.status);

      if (serviceStatuses.some(s => s === 'unhealthy')) {
        health.status = 'unhealthy';
      } else if (serviceStatuses.some(s => s === 'degraded')) {
        health.status = 'degraded';
      }
    }

    const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;

    return NextResponse.json(health, {
      status: statusCode,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Health check error:', error);

    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      {
        status: 503,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      }
    );
  }
}

/**
 * Check health of all services
 */
async function checkServices(): Promise<ServiceHealth> {
  const checks = await Promise.allSettled([
    checkDatabase(),
    checkRedis(),
    checkEmail(),
    checkAI(),
  ]);

  return {
    database: checks[0].status === 'fulfilled' ? checks[0].value : { status: 'unhealthy', message: 'Check failed' },
    redis: checks[1].status === 'fulfilled' ? checks[1].value : { status: 'unhealthy', message: 'Check failed' },
    email: checks[2].status === 'fulfilled' ? checks[2].value : { status: 'unhealthy', message: 'Check failed' },
    ai: checks[3].status === 'fulfilled' ? checks[3].value : { status: 'unhealthy', message: 'Check failed' },
  };
}

/**
 * Check database connectivity
 */
async function checkDatabase(): Promise<ServiceStatus> {
  const startTime = Date.now();

  try {
    // Simple query to check database connection
    await prisma.$queryRaw`SELECT 1`;

    return {
      status: 'healthy',
      responseTime: Date.now() - startTime,
    };
  } catch (error) {
    console.error('Database health check failed:', error);

    return {
      status: 'unhealthy',
      message: error instanceof Error ? error.message : 'Database connection failed',
      responseTime: Date.now() - startTime,
    };
  }
}

/**
 * Check Redis connectivity
 */
async function checkRedis(): Promise<ServiceStatus> {
  const startTime = Date.now();

  if (!isRedisConfigured()) {
    return {
      status: 'not_configured',
      message: 'Redis not configured (using in-memory fallback)',
    };
  }

  try {
    const isHealthy = await checkRedisHealth();

    if (isHealthy) {
      return {
        status: 'healthy',
        responseTime: Date.now() - startTime,
      };
    }

    return {
      status: 'unhealthy',
      message: 'Redis ping failed',
      responseTime: Date.now() - startTime,
    };
  } catch (error) {
    console.error('Redis health check failed:', error);

    return {
      status: 'degraded',
      message: 'Redis health check error (falling back to memory)',
      responseTime: Date.now() - startTime,
    };
  }
}

/**
 * Check email service configuration
 */
async function checkEmail(): Promise<ServiceStatus> {
  const apiKey = process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY;

  if (!apiKey) {
    return {
      status: 'not_configured',
      message: 'Email service not configured',
    };
  }

  // For now, just check if the API key is configured
  // In the future, we could do a test send to verify
  return {
    status: 'healthy',
    message: 'Email service configured',
  };
}

/**
 * Check AI service configuration
 */
async function checkAI(): Promise<ServiceStatus> {
  const openaiKey = process.env.OPENAI_API_KEY;
  const googleKey = process.env.GOOGLE_AI_API_KEY;

  if (!openaiKey && !googleKey) {
    return {
      status: 'not_configured',
      message: 'No AI providers configured',
    };
  }

  const providers = [];
  if (openaiKey) providers.push('OpenAI');
  if (googleKey) providers.push('Google AI');

  return {
    status: 'healthy',
    message: `AI providers configured: ${providers.join(', ')}`,
  };
}
