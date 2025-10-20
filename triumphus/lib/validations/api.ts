// API Route Validation Schemas
// All request/response validation schemas using Zod

import { z } from 'zod'

// ============================================================================
// BUSINESS IDEA & ONBOARDING
// ============================================================================

export const businessIdeaSchema = z.object({
  description: z.string().min(10, 'Please provide more detail about your business idea'),
  industry: z.string().min(2, 'Industry is required'),
  targetMarket: z.string().min(5, 'Target market is required'),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  skills: z.string().optional(),
  goals: z.string().optional(),
  challenges: z.string().optional(),
  businessName: z.string().optional(),
  email: z.string().email('Invalid email address').optional(),
})

export const onboardingMessageSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['ai', 'user']),
    content: z.string(),
    timestamp: z.coerce.date(),
  })),
  currentPhase: z.number().int().min(0).max(10),
})

// ============================================================================
// PROJECT / BUSINESS GENERATION
// ============================================================================

export const generateBusinessSchema = z.object({
  businessIdea: businessIdeaSchema,
  userId: z.string().uuid().optional(), // Optional for now, required after auth
})

export const projectIdSchema = z.object({
  id: z.string().min(1, 'Project ID is required'),
})

export const updateProjectSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['processing', 'building', 'completed', 'failed']).optional(),
  phase: z.enum(['strategy', 'development', 'marketing', 'finalization']).optional(),
  overallProgress: z.number().int().min(0).max(100).optional(),
})

// ============================================================================
// AGENTS
// ============================================================================

export const createAgentSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1),
  role: z.enum(['manager', 'developer', 'marketer', 'designer', 'analyst', 'coordinator']),
  description: z.string(),
  isManager: z.boolean().default(false),
  managerId: z.string().uuid().optional(),
  capabilities: z.array(z.string()),
})

export const updateAgentSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['idle', 'working', 'blocked', 'completed', 'failed']).optional(),
  currentTaskId: z.string().uuid().optional(),
  metrics: z.object({
    tasksCompleted: z.number().int(),
    successRate: z.number().int().min(0).max(100),
    averageTaskTime: z.number().int(),
    tokensUsed: z.number().int(),
  }).optional(),
})

// ============================================================================
// TASKS
// ============================================================================

export const createTaskSchema = z.object({
  projectId: z.string().uuid(),
  agentId: z.string().uuid().optional(),
  title: z.string().min(1),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  estimatedDuration: z.number().int().positive().optional(),
  dependsOn: z.array(z.string().uuid()).optional(),
})

export const updateTaskSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['queued', 'in_progress', 'completed', 'blocked', 'failed']).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  agentId: z.string().uuid().optional(),
  resultData: z.any().optional(),
})

// ============================================================================
// OUTPUTS (Deliverables)
// ============================================================================

export const createOutputSchema = z.object({
  projectId: z.string().uuid(),
  agentId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string(),
  type: z.enum(['document', 'code', 'design', 'strategy', 'marketing', 'financial']),
  content: z.string().optional(),
  fileUrl: z.string().url().optional(),
  metadata: z.record(z.any()).optional(),
  tags: z.array(z.string()).optional(),
})

export const updateOutputSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['draft', 'pending_review', 'needs_changes', 'approved', 'published']).optional(),
  content: z.string().optional(),
  version: z.number().int().positive().optional(),
})

export const addOutputCommentSchema = z.object({
  outputId: z.string().uuid(),
  userId: z.string().uuid(),
  userName: z.string().min(1),
  content: z.string().min(1, 'Comment cannot be empty'),
  replyToId: z.string().uuid().optional(),
})

// ============================================================================
// MESSAGES / COMMUNICATION
// ============================================================================

export const sendMessageSchema = z.object({
  projectId: z.string().uuid(),
  senderId: z.string().uuid(),
  senderName: z.string().min(1),
  senderRole: z.string(),
  content: z.string().min(1, 'Message cannot be empty'),
  isIntervention: z.boolean().default(false),
  userId: z.string().uuid().optional(),
  agentId: z.string().uuid().optional(),
})

// ============================================================================
// AUDIT LOG
// ============================================================================

export const createAuditLogSchema = z.object({
  projectId: z.string().uuid(),
  agentId: z.string().uuid().optional(),
  agentName: z.string().optional(),
  action: z.string().min(1),
  details: z.string(),
  type: z.enum(['info', 'success', 'warning', 'error']),
  metadata: z.record(z.any()).optional(),
})

// ============================================================================
// QUERY PARAMS (for GET requests)
// ============================================================================

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
})

export const projectQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  status: z.enum(['processing', 'building', 'completed', 'failed']).optional(),
  ...paginationSchema.shape,
})

export const taskQuerySchema = z.object({
  projectId: z.string().uuid().optional(),
  agentId: z.string().uuid().optional(),
  status: z.enum(['queued', 'in_progress', 'completed', 'blocked', 'failed']).optional(),
  ...paginationSchema.shape,
})

export const outputQuerySchema = z.object({
  projectId: z.string().uuid().optional(),
  agentId: z.string().uuid().optional(),
  type: z.enum(['document', 'code', 'design', 'strategy', 'marketing', 'financial']).optional(),
  status: z.enum(['draft', 'pending_review', 'needs_changes', 'approved', 'published']).optional(),
  ...paginationSchema.shape,
})

// ============================================================================
// TYPE EXPORTS (for TypeScript usage)
// ============================================================================

export type BusinessIdea = z.infer<typeof businessIdeaSchema>
export type OnboardingMessage = z.infer<typeof onboardingMessageSchema>
export type GenerateBusiness = z.infer<typeof generateBusinessSchema>
export type CreateAgent = z.infer<typeof createAgentSchema>
export type UpdateAgent = z.infer<typeof updateAgentSchema>
export type CreateTask = z.infer<typeof createTaskSchema>
export type UpdateTask = z.infer<typeof updateTaskSchema>
export type CreateOutput = z.infer<typeof createOutputSchema>
export type UpdateOutput = z.infer<typeof updateOutputSchema>
export type AddOutputComment = z.infer<typeof addOutputCommentSchema>
export type SendMessage = z.infer<typeof sendMessageSchema>
export type CreateAuditLog = z.infer<typeof createAuditLogSchema>
export type ProjectQuery = z.infer<typeof projectQuerySchema>
export type TaskQuery = z.infer<typeof taskQuerySchema>
export type OutputQuery = z.infer<typeof outputQuerySchema>
