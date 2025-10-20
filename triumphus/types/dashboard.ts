// Agent Dashboard Type Definitions

export type AgentStatus = 'idle' | 'working' | 'blocked' | 'completed' | 'failed';

export type AgentRole =
  | 'manager'
  | 'developer'
  | 'marketer'
  | 'designer'
  | 'analyst'
  | 'coordinator';

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  status: 'queued' | 'in_progress' | 'completed' | 'blocked' | 'failed';
  progress: number; // 0-100
  startedAt?: Date;
  completedAt?: Date;
  estimatedDuration?: number; // minutes
  dependencies?: string[]; // task IDs
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface AgentMessage {
  id: string;
  agentId: string;
  content: string;
  timestamp: Date;
  type: 'status' | 'question' | 'update' | 'error';
}

export interface AgentAction {
  id: string;
  type: 'restart' | 'pause' | 'cancel' | 'assign' | 'comment';
  label: string;
  icon: string;
  variant?: 'default' | 'destructive' | 'outline';
}

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  avatar?: string;
  status: AgentStatus;
  description: string;
  currentTask?: AgentTask;
  tasks: AgentTask[];
  subordinates?: string[]; // Agent IDs managed by this agent
  managerId?: string; // Manager agent ID
  capabilities: string[];
  metrics: {
    tasksCompleted: number;
    successRate: number;
    averageTaskTime: number; // minutes
    tokensUsed: number;
  };
  lastActive: Date;
  isManager: boolean;
}

export interface AgentHierarchy {
  rootAgents: Agent[]; // Top-level manager agents
  allAgents: Map<string, Agent>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  agentId: string;
  agentName: string;
  action: string;
  details: string;
  type: 'info' | 'success' | 'warning' | 'error';
  metadata?: Record<string, any>;
}

export interface TaskBoard {
  id: string;
  name: string;
  columns: TaskColumn[];
}

export interface TaskColumn {
  id: string;
  title: string;
  tasks: AgentTask[];
  status: AgentTask['status'];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: AgentRole | 'user';
  content: string;
  timestamp: Date;
  isIntervention?: boolean;
}

export interface BuildingProgress {
  businessId: string;
  businessName: string;
  phase: string;
  overallProgress: number; // 0-100
  startedAt: Date;
  estimatedCompletion?: Date;
  agents: Agent[];
  hierarchy: AgentHierarchy;
  auditLog: AuditLogEntry[];
  activeConversations: number;
  totalTasks: number;
  completedTasks: number;
}

export type OutputType =
  | 'document'
  | 'code'
  | 'design'
  | 'strategy'
  | 'marketing'
  | 'financial';

export type OutputStatus =
  | 'draft'
  | 'pending_review'
  | 'needs_changes'
  | 'approved'
  | 'published';

export interface OutputComment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: Date;
  isResolved?: boolean;
  replyTo?: string; // Comment ID for threaded replies
}

export interface AgentOutput {
  id: string;
  title: string;
  description: string;
  type: OutputType;
  status: OutputStatus;
  agentId: string;
  agentName: string;
  agentRole: AgentRole;
  createdAt: Date;
  updatedAt: Date;
  version: number;
  content?: string; // For text content
  fileUrl?: string; // For downloadable files
  previewUrl?: string; // For previews
  metadata?: {
    fileSize?: string;
    fileType?: string;
    wordCount?: number;
    linesOfCode?: number;
    [key: string]: any;
  };
  comments: OutputComment[];
  tags?: string[];
}

export interface OutputReviewStats {
  totalOutputs: number;
  pendingReview: number;
  approved: number;
  needsChanges: number;
  commentsCount: number;
}
