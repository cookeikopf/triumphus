/**
 * Environment Variable Validation
 *
 * Validates all required environment variables on startup
 * Provides type-safe access to configuration
 */

import { z } from 'zod';

// ============================================================================
// Environment Schema
// ============================================================================

const envSchema = z.object({
  // Node Environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Database
  DATABASE_URL: z.string().url().min(1),

  // Authentication
  NEXTAUTH_URL: z.string().url().min(1),
  NEXTAUTH_SECRET: z.string().min(32),

  // OAuth Providers (optional)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),

  // AI Providers (at least one required)
  OPENAI_API_KEY: z.string().optional(),
  GOOGLE_AI_API_KEY: z.string().optional(),

  // Stripe (required for payments)
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().optional(),

  // Email Service (optional but recommended)
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.union([z.string().email(), z.literal('')]).optional(),
  SENDGRID_API_KEY: z.string().optional(),

  // Redis (optional but recommended for rate limiting)
  UPSTASH_REDIS_REST_URL: z.union([z.string().url(), z.literal('')]).optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

  // Monitoring & Analytics (optional)
  NEXT_PUBLIC_SENTRY_DSN: z.union([z.string().url(), z.literal('')]).optional(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.union([z.string().url(), z.literal('')]).optional(),

  // Support Chat (optional)
  NEXT_PUBLIC_CRISP_WEBSITE_ID: z.string().optional(),

  // Storage (optional)
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_REGION: z.string().optional(),
  AWS_S3_BUCKET: z.string().optional(),
});

// ============================================================================
// Validation Functions
// ============================================================================

/**
 * Validate environment variables
 * Throws error if validation fails
 */
export function validateEnv() {
  try {
    const parsed = envSchema.parse(process.env);

    // Additional validation rules
    validateAIProvider(parsed);
    validateStripeConfig(parsed);
    validateEmailConfig(parsed);

    return parsed;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment validation failed:');
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
      throw new Error('Invalid environment configuration');
    }
    throw error;
  }
}

/**
 * Validate that at least one AI provider is configured
 */
function validateAIProvider(env: z.infer<typeof envSchema>) {
  if (!env.OPENAI_API_KEY && !env.GOOGLE_AI_API_KEY) {
    console.warn(
      '⚠️  Warning: No AI provider configured. ' +
      'Set OPENAI_API_KEY or GOOGLE_AI_API_KEY for AI features.'
    );
  }
}

/**
 * Validate Stripe configuration
 */
function validateStripeConfig(env: z.infer<typeof envSchema>) {
  const hasStripe = !!(
    env.STRIPE_SECRET_KEY ||
    env.STRIPE_WEBHOOK_SECRET ||
    env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  );

  if (hasStripe) {
    if (!env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is required when Stripe is configured');
    }
    if (!env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      throw new Error('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is required when Stripe is configured');
    }
    if (!env.STRIPE_WEBHOOK_SECRET && env.NODE_ENV === 'production') {
      console.warn('⚠️  Warning: STRIPE_WEBHOOK_SECRET should be set in production');
    }
  } else if (env.NODE_ENV === 'production') {
    console.warn('⚠️  Warning: Stripe not configured. Payment features will not work.');
  }
}

/**
 * Validate email configuration
 */
function validateEmailConfig(env: z.infer<typeof envSchema>) {
  const hasEmail = !!(env.RESEND_API_KEY || env.SENDGRID_API_KEY);

  if (hasEmail && !env.EMAIL_FROM) {
    throw new Error('EMAIL_FROM is required when email service is configured');
  }

  if (!hasEmail && env.NODE_ENV === 'production') {
    console.warn('⚠️  Warning: No email service configured. Email features will not work.');
  }
}

// ============================================================================
// Type-Safe Environment Access
// ============================================================================

type EnvConfig = z.infer<typeof envSchema>;

let cachedEnv: EnvConfig | null = null;

/**
 * Get validated environment configuration
 * Throws error on first call if validation fails
 */
export function getEnv(): EnvConfig {
  if (!cachedEnv) {
    cachedEnv = validateEnv();
  }
  return cachedEnv;
}

/**
 * Check if a feature is enabled based on environment
 */
export function isFeatureEnabled(feature: keyof typeof featureFlags): boolean {
  const env = getEnv();
  return featureFlags[feature](env);
}

const featureFlags = {
  payments: (env: EnvConfig) => !!(
    env.STRIPE_SECRET_KEY && env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ),
  email: (env: EnvConfig) => !!(
    (env.RESEND_API_KEY || env.SENDGRID_API_KEY) && env.EMAIL_FROM
  ),
  aiOpenAI: (env: EnvConfig) => !!env.OPENAI_API_KEY,
  aiGoogle: (env: EnvConfig) => !!env.GOOGLE_AI_API_KEY,
  rateLimiting: (env: EnvConfig) => !!(
    env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
  ),
  errorTracking: (env: EnvConfig) => !!env.NEXT_PUBLIC_SENTRY_DSN,
  analytics: (env: EnvConfig) => !!(
    env.NEXT_PUBLIC_POSTHOG_KEY && env.NEXT_PUBLIC_POSTHOG_HOST
  ),
  supportChat: (env: EnvConfig) => !!env.NEXT_PUBLIC_CRISP_WEBSITE_ID,
  storage: (env: EnvConfig) => !!(
    env.AWS_ACCESS_KEY_ID &&
    env.AWS_SECRET_ACCESS_KEY &&
    env.AWS_REGION &&
    env.AWS_S3_BUCKET
  ),
} as const;

/**
 * Get feature status summary
 */
export function getFeatureStatus(): Record<string, boolean> {
  const env = getEnv();
  return Object.keys(featureFlags).reduce((acc, key) => {
    acc[key] = featureFlags[key as keyof typeof featureFlags](env);
    return acc;
  }, {} as Record<string, boolean>);
}

/**
 * Print environment validation summary
 */
export function printEnvSummary() {
  console.log('\n🔧 Environment Configuration:');
  console.log(`   NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
  console.log('\n📊 Feature Status:');

  const features = getFeatureStatus();
  Object.entries(features).forEach(([feature, enabled]) => {
    const icon = enabled ? '✅' : '❌';
    const label = feature.replace(/([A-Z])/g, ' $1').trim();
    console.log(`   ${icon} ${label}`);
  });

  console.log('');
}

// Run validation on module import in development
if (process.env.NODE_ENV !== 'test') {
  try {
    validateEnv();
    if (process.env.NODE_ENV === 'development') {
      printEnvSummary();
    }
  } catch (error) {
    console.error('Failed to validate environment:', error);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
}
