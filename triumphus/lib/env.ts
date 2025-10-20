// Environment Variable Validation
// Validates that all required environment variables are set and typed correctly

import { z } from 'zod'

// Define the schema for environment variables
const envSchema = z.object({
  // Node
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Database (Supabase)
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),

  // Authentication
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),

  // AI APIs
  OPENAI_API_KEY: z.string().min(1).optional(),
  GOOGLE_AI_API_KEY: z.string().min(1).optional(),

  // Stripe (Optional for MVP)
  STRIPE_SECRET_KEY: z.string().startsWith('sk_').optional(),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().startsWith('pk_').optional(),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_').optional(),
  STRIPE_STARTER_PRICE_ID: z.string().optional(),
  STRIPE_PRO_PRICE_ID: z.string().optional(),
  STRIPE_AGENCY_PRICE_ID: z.string().optional(),

  // Encryption
  ENCRYPTION_KEY: z.string().length(64).optional(),

  // Feature Flags
  ENABLE_PAYMENTS: z.string().transform((val) => val === 'true').default('false'),
  ENABLE_ANALYTICS: z.string().transform((val) => val === 'true').default('false'),
  ENABLE_RATE_LIMITING: z.string().transform((val) => val === 'true').default('false'),

  // Analytics (Optional)
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),

  // Support (Optional)
  NEXT_PUBLIC_CRISP_WEBSITE_ID: z.string().optional(),

  // Vercel Deployment (Optional)
  VERCEL_TOKEN: z.string().optional(),
  VERCEL_TEAM_ID: z.string().optional(),

  // Judge0 Code Execution (Optional - uses free tier by default)
  JUDGE0_API_URL: z.string().url().optional().default('https://ce.judge0.com'),
  JUDGE0_API_KEY: z.string().optional(),
  JUDGE0_AUTH_TOKEN: z.string().optional(),
  JUDGE0_AUTH_HEADER: z.string().optional().default('X-Auth-Token'),

  // Code Execution Feature Flag
  ENABLE_CODE_EXECUTION: z.string().transform((val) => val === 'true').default('false'),

  // Redis for Rate Limiting (Optional)
  UPSTASH_REDIS_URL: z.string().url().optional(),
  UPSTASH_REDIS_TOKEN: z.string().optional(),

  // Email Service (Optional)
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().email().optional(),

  // Error Monitoring (Optional)
  SENTRY_DSN: z.string().optional().transform((val) => val && val.length > 0 ? val : undefined),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional().transform((val) => val && val.length > 0 ? val : undefined),
})

// Parse and validate environment variables
let env: z.infer<typeof envSchema>

try {
  env = envSchema.parse(process.env)
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('❌ Invalid environment variables:')
    console.error(error.flatten().fieldErrors)
    throw new Error('Invalid environment variables')
  }
  throw error
}

export { env }

// Type-safe environment variable access
export function getEnv<K extends keyof typeof env>(key: K): typeof env[K] {
  return env[key]
}

// Check if feature is enabled
export function isFeatureEnabled(feature: 'payments' | 'analytics' | 'rate_limiting' | 'code_execution'): boolean {
  const featureMap = {
    payments: env.ENABLE_PAYMENTS,
    analytics: env.ENABLE_ANALYTICS,
    rate_limiting: env.ENABLE_RATE_LIMITING,
    code_execution: env.ENABLE_CODE_EXECUTION,
  }
  return featureMap[feature]
}

// Export specific configurations
export const judge0Config = {
  apiUrl: env.JUDGE0_API_URL,
  apiKey: env.JUDGE0_API_KEY,
  authToken: env.JUDGE0_AUTH_TOKEN,
  authHeader: env.JUDGE0_AUTH_HEADER,
}

export const redisConfig = {
  url: env.UPSTASH_REDIS_URL,
  token: env.UPSTASH_REDIS_TOKEN,
}
