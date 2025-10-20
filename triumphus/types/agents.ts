export interface BusinessIdea {
  description: string
  industry: string
  targetMarket: string
  budget: string
  timeline: string
  skills: string
  goals: string
  challenges?: string
  businessName?: string
  email?: string
}

export interface Strategy {
  businessName: string
  executiveSummary: string
  valueProposition: string
  targetMarket: string
  revenueModel: string
  competitiveAdvantage: string
  launchPlan: string
  keyMetrics: string[]
  challenges: string[]
  solutions: string[]
  keyFeatures?: string[]
  marketingBudget?: string
  launchGoals?: string[]
}

export interface AgentResponse {
  agentName: string
  message: string
  output: any
  status: 'thinking' | 'working' | 'complete' | 'error'
  timestamp: Date
}

export interface DeveloperOutput {
  html: string
  css: string
  javascript?: string
  react?: string
  preview?: string
  files: {
    name: string
    content: string
    type: string
  }[]
}

export interface MarketerOutput {
  launchPlan: {
    week: number
    day: number
    task: string
    description: string
    deliverable: string
  }[]
  emailTemplates: {
    subject: string
    body: string
    purpose: string
  }[]
  socialPosts: {
    platform: string
    content: string
    schedule: string
  }[]
  contentCalendar: {
    date: string
    content: string
    channel: string
  }[]
  adCopy?: {
    headline: string
    description: string
    cta: string
  }[]
}

export interface BusinessPackage {
  id: string
  createdAt: Date
  businessIdea: BusinessIdea
  strategy: Strategy
  developerOutput: DeveloperOutput
  marketerOutput: MarketerOutput
  status: 'processing' | 'complete' | 'error'
  downloadUrl?: string
}

export interface BusinessVision {
  id: string
  projectId: string
  masterPrompt: string
  prdDocument: ProductRequirementsDocument
  coreValues: string[]
  successMetrics: SuccessMetric[]
  insights: BusinessInsights
  createdAt: Date
}

export interface ProductRequirementsDocument {
  executiveSummary: string
  problemSpace: {
    problem: string
    impact: string
    currentSolutions: string[]
    gaps: string[]
  }
  solution: {
    approach: string
    keyFeatures: string[]
    differentiators: string[]
  }
  userPersonas: UserPersona[]
  requirements: {
    functional: string[]
    nonFunctional: string[]
    constraints: string[]
  }
  successCriteria: {
    metrics: string[]
    kpis: string[]
    milestones: string[]
  }
  risks: Risk[]
  timeline: ProjectTimeline
}

export interface UserPersona {
  name: string
  description: string
  needs: string[]
  painPoints: string[]
}

export interface Risk {
  risk: string
  impact: 'high' | 'medium' | 'low'
  mitigation: string
}

export interface ProjectTimeline {
  phases: Array<{
    name: string
    duration: string
    deliverables: string[]
  }>
}

export interface SuccessMetric {
  name: string
  target: string | number
  timeframe: string
  measurement: string
}

export interface BusinessInsights {
  industry?: string
  businessName?: string
  tagline?: string
  description?: string
  problemStatement?: string
  solution?: string
  uniqueValue?: string
  targetMarket?: string
  marketSize?: string
  competitors?: string[]
  competitiveAdvantage?: string
  revenueModel?: string
  pricingStrategy?: string
  customerAcquisition?: string
  mvpFeatures?: string[]
  timeline?: string
  budget?: string
  resources?: string
  vision?: string
  mission?: string
  coreValues?: string[]
  successMetrics?: string[]
  yearOneGoals?: string[]
  challenges?: string[]
  risks?: string[]
  assumptions?: string[]
  validationNeeded?: string[]
}

// AgentTask interface for task tracking
export interface AgentTask {
  id?: string
  projectId: string
  userId: string
  agentName: string
  type: string
  input: any
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'
  priority?: number
  createdAt: Date
  name?: string
  description?: string
  progress?: number
  agentId?: string
  updatedAt?: Date
}