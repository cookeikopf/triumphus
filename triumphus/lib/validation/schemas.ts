/**
 * Zod Validation Schemas for API Routes
 *
 * Centralized validation schemas for all API endpoints
 */

import { z } from 'zod';

// ============================================================================
// Common Schemas
// ============================================================================

export const uuidSchema = z.string().uuid();

export const emailSchema = z.string().email().min(3).max(255);

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

// ============================================================================
// User & Settings Schemas
// ============================================================================

export const updateUserSettingsSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  email: emailSchema.optional(),
  notifications: z.object({
    email: z.boolean().optional(),
    browser: z.boolean().optional(),
  }).optional(),
  preferences: z.object({
    theme: z.enum(['light', 'dark', 'auto']).optional(),
    language: z.enum(['en', 'de']).optional(),
  }).optional(),
});

// ============================================================================
// Project Schemas
// ============================================================================

export const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  businessInsights: z.object({
    industry: z.string().optional(),
    businessName: z.string().optional(),
    tagline: z.string().optional(),
    targetAudience: z.string().optional(),
    problemSolving: z.string().optional(),
    valueProposition: z.string().optional(),
    competitors: z.array(z.string()).optional(),
    socialLinks: z.record(z.string()).optional(),
  }).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  status: z.enum(['ACTIVE', 'COMPLETED', 'ARCHIVED']).optional(),
});

// ============================================================================
// Agent Execution Schemas
// ============================================================================

export const executeAgentSchema = z.object({
  projectId: uuidSchema,
  agentId: uuidSchema.optional(),
  taskDescription: z.string().min(1).max(2000),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
});

// ============================================================================
// Campaign Schemas
// ============================================================================

export const createCampaignSchema = z.object({
  projectId: uuidSchema,
  name: z.string().min(1).max(255),
  subject: z.string().min(1).max(500),
  content: z.string().min(1),
  scheduledAt: z.string().datetime().optional(),
  listIds: z.array(z.string()).optional(),
  segmentRules: z.record(z.any()).optional(),
});

export const sendCampaignSchema = z.object({
  campaignId: uuidSchema,
});

export const createAbTestSchema = z.object({
  projectId: uuidSchema,
  name: z.string().min(1).max(255),
  variantA: z.object({
    subject: z.string().min(1).max(500),
    content: z.string().min(1),
  }),
  variantB: z.object({
    subject: z.string().min(1).max(500),
    content: z.string().min(1),
  }),
  testPercentage: z.number().min(10).max(50).default(20),
  winnerMetric: z.enum(['open_rate', 'click_rate', 'conversion_rate']).default('open_rate'),
  scheduledAt: z.string().datetime().optional(),
});

export const createDripCampaignSchema = z.object({
  projectId: uuidSchema,
  name: z.string().min(1).max(255),
  trigger: z.enum(['signup', 'purchase', 'abandoned_cart', 'custom']),
  emails: z.array(z.object({
    subject: z.string().min(1).max(500),
    content: z.string().min(1),
    delayDays: z.number().int().nonnegative(),
  })).min(1).max(10),
});

// ============================================================================
// Content Generation Schemas
// ============================================================================

export const generateBlogSchema = z.object({
  topic: z.string().min(1).max(500),
  keywords: z.array(z.string()).min(1).max(10),
  tone: z.enum(['professional', 'casual', 'friendly', 'authoritative', 'playful']).default('professional'),
  length: z.enum(['short', 'medium', 'long']).default('medium'),
  targetAudience: z.string().max(500).optional(),
});

export const generateSocialSchema = z.object({
  topic: z.string().min(1).max(500),
  platform: z.enum(['twitter', 'linkedin', 'facebook', 'instagram']),
  tone: z.enum(['professional', 'casual', 'friendly', 'authoritative', 'playful']).default('casual'),
  includeHashtags: z.boolean().default(true),
  includeEmojis: z.boolean().default(false),
});

export const generateSeoSchema = z.object({
  targetKeyword: z.string().min(1).max(200),
  topic: z.string().min(1).max(500),
  contentType: z.enum(['blog', 'landing_page', 'product', 'service']),
  competitors: z.array(z.string().url()).max(5).optional(),
});

// ============================================================================
// Subscription Schemas
// ============================================================================

export const createCheckoutSchema = z.object({
  priceId: z.string().min(1),
  successUrl: z.string().url().optional(),
  cancelUrl: z.string().url().optional(),
});

// ============================================================================
// Validation Helper Functions
// ============================================================================

/**
 * Validate request body against a schema
 * Returns parsed data or throws error
 */
export async function validateRequestBody<T>(
  request: Request,
  schema: z.ZodSchema<T>
): Promise<T> {
  try {
    const body = await request.json();
    return schema.parse(body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ValidationError('Invalid request body', error.errors);
    }
    throw error;
  }
}

/**
 * Validate query parameters against a schema
 * Returns parsed data or throws error
 */
export function validateQueryParams<T>(
  searchParams: URLSearchParams,
  schema: z.ZodSchema<T>
): T {
  try {
    const params = Object.fromEntries(searchParams.entries());
    return schema.parse(params);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ValidationError('Invalid query parameters', error.errors);
    }
    throw error;
  }
}

/**
 * Custom validation error class
 */
export class ValidationError extends Error {
  constructor(
    message: string,
    public errors: z.ZodIssue[]
  ) {
    super(message);
    this.name = 'ValidationError';
  }

  toJSON() {
    return {
      error: this.message,
      code: 'VALIDATION_ERROR',
      details: this.errors.map(err => ({
        path: err.path.join('.'),
        message: err.message,
        code: err.code,
      })),
    };
  }
}

/**
 * Handle validation errors in API routes
 */
export function handleValidationError(error: unknown): Response {
  if (error instanceof ValidationError) {
    return Response.json(error.toJSON(), { status: 400 });
  }

  // Unknown error
  console.error('Validation error:', error);
  return Response.json(
    { error: 'Invalid request data', code: 'VALIDATION_ERROR' },
    { status: 400 }
  );
}
