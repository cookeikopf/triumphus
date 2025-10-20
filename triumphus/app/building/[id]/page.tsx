import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { db } from '@/lib/db';
import { BuildingPageClient } from './BuildingPageClient';
import { AgentRole, AgentStatus } from '@/types/dashboard';

export default async function BuildingPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Fetch project with all related data from database
  const project = await db.project.findUnique({
    where: { id: params.id },
    include: {
      agents: {
        include: {
          tasks: {
            orderBy: { createdAt: 'desc' },
          },
          outputs: {
            include: {
              comments: {
                orderBy: { createdAt: 'asc' },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
          manager: {
            select: {
              id: true,
              name: true,
            },
          },
          subordinates: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      },
      tasks: {
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      outputs: {
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
          comments: {
            orderBy: { createdAt: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      messages: {
        orderBy: { createdAt: 'asc' },
      },
      auditLogs: {
        include: {
          agent: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { timestamp: 'desc' },
        take: 100, // Last 100 entries
      },
    },
  });

  if (!project) {
    redirect('/');
  }

  // Verify project ownership
  if (project.userId !== session.user.id) {
    redirect('/');
  }

  // Transform database data to match frontend types
  const transformedAgents = project.agents.map(agent => {
    // Find the current task if currentTaskId is set
    const currentTask = agent.currentTaskId
      ? agent.tasks.find(t => t.id === agent.currentTaskId)
      : undefined;

    return {
    id: agent.id,
    name: agent.name,
    role: agent.role as AgentRole,
    status: agent.status as AgentStatus,
    description: agent.description,
    isManager: agent.isManager,
    managerId: agent.managerId || undefined,
    currentTask: currentTask ? {
      id: currentTask.id,
      title: currentTask.title,
      description: currentTask.description,
      status: currentTask.status as 'queued' | 'in_progress' | 'completed' | 'blocked' | 'failed',
      progress: currentTask.progress,
      priority: currentTask.priority as 'low' | 'medium' | 'high' | 'critical',
      startedAt: currentTask.startedAt || undefined,
      completedAt: currentTask.completedAt || undefined,
      estimatedDuration: currentTask.estimatedDuration || undefined,
    } : undefined,
    tasks: agent.tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status as 'queued' | 'in_progress' | 'completed' | 'blocked' | 'failed',
      progress: task.progress,
      priority: task.priority as 'low' | 'medium' | 'high' | 'critical',
      startedAt: task.startedAt || undefined,
      completedAt: task.completedAt || undefined,
      estimatedDuration: task.estimatedDuration || undefined,
    })),
    subordinates: agent.subordinates.map(s => s.id),
    capabilities: agent.capabilities,
    metrics: {
      tasksCompleted: agent.tasksCompleted,
      successRate: agent.successRate,
      averageTaskTime: agent.averageTaskTime,
      tokensUsed: agent.tokensUsed,
    },
    lastActive: agent.lastActive,
  };
  });

  const transformedOutputs = project.outputs.map(output => ({
    id: output.id,
    title: output.title,
    description: output.description,
    type: output.type as 'document' | 'code' | 'design' | 'strategy' | 'marketing' | 'financial',
    status: output.status as 'draft' | 'pending_review' | 'needs_changes' | 'approved' | 'published',
    agentId: output.agentId,
    agentName: output.agent?.name || 'Unknown Agent',
    agentRole: (output.agent?.role as AgentRole) || 'developer',
    createdAt: output.createdAt,
    updatedAt: output.updatedAt,
    version: output.version,
    content: output.content || undefined,
    metadata: output.metadata as any,
    comments: output.comments.map(comment => ({
      id: comment.id,
      userId: comment.userId,
      userName: comment.userName,
      content: comment.content,
      timestamp: comment.createdAt,
      isResolved: comment.isResolved,
      replyTo: comment.replyToId || undefined,
    })),
    tags: output.tags,
  }));

  const transformedAuditLogs = project.auditLogs.map(log => ({
    id: log.id,
    timestamp: log.timestamp,
    agentId: log.agentId || 'system',
    agentName: log.agentName || 'System',
    action: log.action,
    details: log.details,
    type: log.type as 'info' | 'success' | 'warning' | 'error',
    metadata: log.metadata as any,
  }));

  const transformedMessages = project.messages.map(msg => ({
    id: msg.id,
    senderId: msg.senderId,
    senderName: msg.senderName,
    senderRole: msg.senderRole as AgentRole | 'user',
    content: msg.content,
    timestamp: msg.createdAt,
    isIntervention: msg.isIntervention,
  }));

  return (
    <BuildingPageClient
      projectId={project.id}
      projectName={project.name}
      overallProgress={project.overallProgress}
      agents={transformedAgents}
      outputs={transformedOutputs}
      auditLog={transformedAuditLogs}
      messages={transformedMessages}
    />
  );
}
