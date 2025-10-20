'use client';

import { useState } from 'react';
import { Agent, AuditLogEntry, ChatMessage, AgentOutput, OutputStatus } from '@/types/dashboard';
import { motion } from 'framer-motion';
import {
  Network,
  ListTodo,
  MessageSquare,
  Activity,
  Sparkles,
  TrendingUp,
  FileCheck,
  Brain,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useMagneticHover } from '@/hooks/useMagneticHover';
import { AgentHierarchy } from '@/components/dashboard/AgentHierarchy';
import { AgentDetailPanel } from '@/components/dashboard/AgentDetailPanel';
import { TaskBoard } from '@/components/dashboard/TaskBoard';
import { CommunicationHub } from '@/components/dashboard/CommunicationHub';
import { AuditLog } from '@/components/dashboard/AuditLog';
import { OutputGallery } from '@/components/dashboard/OutputGallery';
import { OutputReviewPanel } from '@/components/dashboard/OutputReviewPanel';
import { CircularProgress } from '@/components/dashboard/CircularProgress';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { CelebrationToast, CelebrationToastData } from '@/components/dashboard/CelebrationToast';
import { ParticleBurst } from '@/components/ui/particle-burst';
import { Header } from '@/components/layout/Header';
import { NeuralFlowView } from '@/components/views/NeuralFlowView';
import { TimelineView } from '@/components/views/TimelineView';
import { AnalyticsDashboard } from '@/components/views/AnalyticsDashboard';
import { SmartOrchestration } from '@/components/orchestration/SmartOrchestration';
import dynamic from 'next/dynamic';

const ShaderBackground = dynamic(
  () => import('@/components/effects/ShaderBackground').then(mod => ({ default: mod.ShaderBackground })),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-purple-500/5 to-background animate-pulse" />
      </div>
    )
  }
);

type ViewMode = 'neural' | 'timeline' | 'analytics' | 'tasks' | 'outputs' | 'communication' | 'audit';

interface BuildingPageClientProps {
  projectId: string;
  projectName: string;
  overallProgress: number;
  agents: Agent[];
  outputs: AgentOutput[];
  auditLog: AuditLogEntry[];
  messages: ChatMessage[];
}

function MagneticTabButton({
  isActive,
  onClick,
  children,
}: {
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const magneticRef = useMagneticHover<HTMLButtonElement>({ strength: 0.25, disabled: isActive });

  return (
    <button
      ref={magneticRef}
      onClick={onClick}
      className={cn(
        'relative flex items-center gap-2 px-5 py-3 rounded-lg font-mono text-sm transition-all whitespace-nowrap group',
        isActive
          ? 'text-foreground'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {children}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
        initial={false}
        animate={{
          opacity: isActive ? 1 : 0,
          scaleX: isActive ? 1 : 0.8,
        }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{
          boxShadow: isActive ? '0 0 12px hsl(var(--primary) / 0.6)' : 'none',
        }}
      />
      {!isActive && (
        <div className="absolute inset-0 rounded-lg bg-primary/0 group-hover:bg-primary/5 transition-colors" />
      )}
    </button>
  );
}

function FloatingMagneticButton({
  onClick,
  isActive,
  activityCount,
}: {
  onClick: () => void;
  isActive: boolean;
  activityCount: number;
}) {
  const magneticRef = useMagneticHover<HTMLButtonElement>({ strength: 0.4 });

  return (
    <motion.button
      ref={magneticRef}
      onClick={onClick}
      className={cn(
        'fixed bottom-6 right-6 p-4 rounded-full shadow-lg transition-all z-30',
        isActive
          ? 'bg-secondary hover:bg-secondary/80'
          : 'bg-primary hover:bg-primary/90 text-primary-foreground'
      )}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        animate={isActive ? {} : {
          rotate: [0, 10, -10, 10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 3,
        }}
      >
        <Activity className="w-6 h-6" />
      </motion.div>

      {!isActive && activityCount > 0 && (
        <motion.div
          className="absolute -top-1 -right-1 bg-green-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring' }}
        >
          {activityCount > 99 ? '99+' : activityCount}
        </motion.div>
      )}
    </motion.button>
  );
}

export function BuildingPageClient({
  projectId,
  projectName,
  overallProgress: initialProgress,
  agents: initialAgents,
  outputs: initialOutputs,
  auditLog: initialAuditLog,
  messages: initialMessages,
}: BuildingPageClientProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('neural');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedOutput, setSelectedOutput] = useState<AgentOutput | null>(null);
  const [activityFeedOpen, setActivityFeedOpen] = useState(false);
  const [orchestrationOpen, setOrchestrationOpen] = useState(false);
  const [celebrationToasts, setCelebrationToasts] = useState<CelebrationToastData[]>([]);
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [outputs, setOutputs] = useState<AgentOutput[]>(initialOutputs);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(initialAuditLog);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(initialMessages);
  const [overallProgress, setOverallProgress] = useState(initialProgress);
  const [particleBurst, setParticleBurst] = useState(false);

  const showCelebration = (title: string, message: string, type?: CelebrationToastData['type']) => {
    const newToast: CelebrationToastData = {
      id: `toast-${Date.now()}-${Math.random()}`,
      title,
      message,
      type: type || 'success',
      duration: 5000,
    };
    setCelebrationToasts(prev => [...prev, newToast]);
  };

  const dismissToast = (id: string) => {
    setCelebrationToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleAgentClick = (agent: Agent) => {
    setSelectedAgent(agent);
  };

  const handleAgentAction = (action: string, agentId: string, data?: any) => {
    console.log('Agent action:', action, agentId, data);
    const newEntry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date(),
      agentId,
      agentName: agents.find(a => a.id === agentId)?.name || 'Unknown',
      action: action.toUpperCase(),
      details: `User performed ${action} action`,
      type: 'warning',
    };
    setAuditLog(prev => [newEntry, ...prev]);
  };

  const handleSendMessage = (content: string, isIntervention?: boolean) => {
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'user',
      senderName: 'Business Owner',
      senderRole: 'user',
      content,
      timestamp: new Date(),
      isIntervention,
    };
    setChatMessages(prev => [...prev, newMessage]);

    const newEntry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date(),
      agentId: 'user',
      agentName: 'Business Owner',
      action: isIntervention ? 'INTERVENTION' : 'MESSAGE',
      details: content,
      type: isIntervention ? 'warning' : 'info',
    };
    setAuditLog(prev => [newEntry, ...prev]);
  };

  const handleOutputClick = (output: AgentOutput) => {
    setSelectedOutput(output);
  };

  const handleOutputStatusChange = (outputId: string, status: OutputStatus) => {
    setOutputs(prev =>
      prev.map(o =>
        o.id === outputId
          ? { ...o, status, updatedAt: new Date() }
          : o
      )
    );

    const output = outputs.find(o => o.id === outputId);
    if (output) {
      const newEntry: AuditLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date(),
        agentId: 'user',
        agentName: 'Business Owner',
        action: 'STATUS_CHANGE',
        details: `Changed status of "${output.title}" to ${status.replace('_', ' ')}`,
        type: status === 'approved' ? 'success' : 'warning',
      };
      setAuditLog(prev => [newEntry, ...prev]);
    }
  };

  const handleAddComment = (outputId: string, content: string, replyTo?: string) => {
    const newComment = {
      id: `comment-${Date.now()}`,
      userId: 'u1',
      userName: 'Business Owner',
      content,
      timestamp: new Date(),
      isResolved: false,
      replyTo,
    };

    setOutputs(prev =>
      prev.map(o =>
        o.id === outputId
          ? { ...o, comments: [...o.comments, newComment], updatedAt: new Date() }
          : o
      )
    );

    if (selectedOutput?.id === outputId) {
      setSelectedOutput(prev =>
        prev ? { ...prev, comments: [...prev.comments, newComment] } : null
      );
    }
  };

  const handleResolveComment = (outputId: string, commentId: string) => {
    setOutputs(prev =>
      prev.map(o =>
        o.id === outputId
          ? {
              ...o,
              comments: o.comments.map(c =>
                c.id === commentId ? { ...c, isResolved: true } : c
              ),
            }
          : o
      )
    );

    if (selectedOutput?.id === outputId) {
      setSelectedOutput(prev =>
        prev
          ? {
              ...prev,
              comments: prev.comments.map(c =>
                c.id === commentId ? { ...c, isResolved: true } : c
              ),
            }
          : null
      );
    }
  };

  const handleAutoAssign = () => {
    showCelebration('🎯 Auto-Assign', 'Tasks are being automatically assigned to agents', 'info');

    const newEntry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date(),
      agentId: 'system',
      agentName: 'Smart Orchestration',
      action: 'AUTO_ASSIGN',
      details: 'Automatically assigned queued tasks to available agents',
      type: 'success',
    };
    setAuditLog(prev => [newEntry, ...prev]);
  };

  const handleRebalance = () => {
    showCelebration('⚖️ Rebalance', 'Workload is being redistributed for optimal efficiency', 'info');

    const newEntry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date(),
      agentId: 'system',
      agentName: 'Smart Orchestration',
      action: 'REBALANCE',
      details: 'Rebalanced workload across all agents',
      type: 'success',
    };
    setAuditLog(prev => [newEntry, ...prev]);
  };

  const allTasks = agents.flatMap(agent => agent.tasks);

  const viewModes = [
    { id: 'neural', label: 'Neural Flow', icon: Network },
    { id: 'timeline', label: 'Timeline', icon: TrendingUp },
    { id: 'analytics', label: 'Analytics', icon: Activity },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'outputs', label: 'Outputs', icon: FileCheck },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'audit', label: 'Activity Log', icon: Activity },
  ];

  return (
    <ShaderBackground>
      <div className="min-h-screen relative overflow-hidden w-full">
        <Header showBack backHref="/" backLabel="Home" showSettings />

        <ParticleBurst trigger={particleBurst} x={50} y={30} particleCount={40} />

        <div className="container mx-auto px-6 py-10">
        <div className="mb-10">
          <Card className="glass-strong card-float p-10">
            <div className="grid grid-cols-[1fr_auto_1fr] gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-4 mb-4">
                  <motion.div
                    className="p-2 rounded-xl bg-primary/10 glow-subtle relative"
                    animate={{
                      boxShadow: [
                        '0 0 16px -6px hsl(var(--primary) / 0.3)',
                        '0 0 24px -4px hsl(var(--primary) / 0.5)',
                        '0 0 16px -6px hsl(var(--primary) / 0.3)',
                      ],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <motion.div
                      animate={{
                        scale: [1, 1.05, 1],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      <Sparkles className="w-7 h-7 text-primary" />
                    </motion.div>
                    <motion.div
                      className="absolute inset-0 rounded-xl border-2 border-primary"
                      animate={{
                        scale: [1, 1.5, 1.5],
                        opacity: [0.5, 0, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                    />
                  </motion.div>
                  <h1 className="font-heading font-bold tracking-tight">{projectName}</h1>
                </div>
                <Badge className="font-mono mb-3 px-3 py-1">
                  <motion.div
                    className="w-2 h-2 bg-green-500 rounded-full mr-2"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [1, 0.8, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                  LIVE
                </Badge>
                <p className="label-uppercase text-muted-foreground mt-2">
                  BUILD ID: {projectId.toUpperCase().slice(0, 8)}
                </p>
              </motion.div>

              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
                className="kpi-glow"
              >
                <CircularProgress
                  progress={overallProgress}
                  size={200}
                  strokeWidth={16}
                  animated={true}
                />
              </motion.div>

              <motion.div
                className="space-y-6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              >
                <div
                  className="flex items-center gap-4 group cursor-help"
                  title="Success Rate = Completed Tasks / Total Tasks"
                >
                  <div className="p-3 rounded-xl bg-primary/10 glow-subtle group-hover:bg-primary/15 transition-colors">
                    <TrendingUp className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="label-uppercase text-muted-foreground mb-1">EFFICIENCY</p>
                    <p className="text-2xl font-bold font-mono">
                      {agents.length > 0 ? Math.round(agents.reduce((sum, a) => sum + a.metrics.successRate, 0) / agents.length) : 0}%
                    </p>
                  </div>
                </div>
                <div
                  className="flex items-center gap-4 group cursor-help"
                  title="Agents currently processing tasks"
                >
                  <div className="p-3 rounded-xl bg-status-approved/10 group-hover:bg-status-approved/15 transition-colors">
                    <Activity className="w-6 h-6 text-status-approved" />
                  </div>
                  <div>
                    <p className="label-uppercase text-muted-foreground mb-1">ACTIVE AGENTS</p>
                    <p className="text-2xl font-bold font-mono">
                      {agents.filter(a => a.status === 'working').length}/{agents.length}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </Card>

          <motion.div
            className="grid grid-cols-4 gap-6 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          >
            <Card className="p-6 glass card-float-hover group">
              <p className="label-uppercase text-muted-foreground mb-2">ACTIVE AGENTS</p>
              <p className="text-3xl font-bold font-mono group-hover:text-primary transition-colors">
                {agents.filter(a => a.status === 'working').length}/{agents.length}
              </p>
            </Card>
            <Card className="p-6 glass card-float-hover group">
              <p className="label-uppercase text-muted-foreground mb-2">TASKS IN PROGRESS</p>
              <p className="text-3xl font-bold font-mono group-hover:text-primary transition-colors">
                {allTasks.filter(t => t.status === 'in_progress').length}
              </p>
            </Card>
            <Card className="p-6 glass card-float-hover group">
              <p className="label-uppercase text-muted-foreground mb-2">COMPLETED TASKS</p>
              <p className="text-3xl font-bold font-mono group-hover:text-status-approved transition-colors">
                {allTasks.filter(t => t.status === 'completed').length}
              </p>
            </Card>
            <Card className="p-6 glass card-float-hover group">
              <p className="label-uppercase text-muted-foreground mb-2">AVG SUCCESS RATE</p>
              <p className="text-3xl font-bold font-mono group-hover:text-primary transition-colors">
                {agents.length > 0 ? Math.round(agents.reduce((sum, a) => sum + a.metrics.successRate, 0) / agents.length) : 0}%
              </p>
            </Card>
          </motion.div>
        </div>

        <motion.div
          className="flex gap-1 mb-8 overflow-x-auto pb-2 px-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
        >
          <div className="glass-strong rounded-xl p-1 flex gap-1">
            {viewModes.map(mode => {
              const Icon = mode.icon;
              return (
                <MagneticTabButton
                  key={mode.id}
                  isActive={viewMode === mode.id}
                  onClick={() => setViewMode(mode.id as ViewMode)}
                >
                  <Icon className="w-4 h-4" />
                  {mode.label}
                </MagneticTabButton>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          className="min-h-[600px]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
        >
          {viewMode === 'neural' && (
            <Card className="glass-strong card-float overflow-hidden h-[700px] relative">
              {agents.length > 0 ? (
                <NeuralFlowView
                  agents={agents}
                  onAgentClick={handleAgentClick}
                  selectedAgentId={selectedAgent?.id}
                  className="absolute inset-0"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">No agents yet. Complete onboarding to get started.</p>
                </div>
              )}
            </Card>
          )}

          {viewMode === 'timeline' && (
            <Card className="glass-strong card-float overflow-hidden h-[700px] relative">
              {agents.length > 0 ? (
                <TimelineView
                  agents={agents}
                  onTaskClick={(task) => {
                    const agent = agents.find(a => a.tasks.some(t => t.id === task.id));
                    if (agent) handleAgentClick(agent);
                  }}
                  className="absolute inset-0"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">No agents yet. Complete onboarding to get started.</p>
                </div>
              )}
            </Card>
          )}

          {viewMode === 'analytics' && (
            <Card className="glass-strong card-float overflow-hidden h-[700px] relative">
              {agents.length > 0 ? (
                <AnalyticsDashboard agents={agents} className="absolute inset-0" />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">No data yet. Complete onboarding to see analytics.</p>
                </div>
              )}
            </Card>
          )}

          {viewMode === 'tasks' && (
            allTasks.length > 0 ? (
              <TaskBoard
                tasks={allTasks}
                onTaskClick={(task) => {
                  const agent = agents.find(a => a.tasks.some(t => t.id === task.id));
                  if (agent) handleAgentClick(agent);
                }}
              />
            ) : (
              <Card className="glass-strong card-float h-[700px] flex items-center justify-center">
                <p className="text-muted-foreground">No tasks yet. Agents will create tasks as they work.</p>
              </Card>
            )
          )}

          {viewMode === 'outputs' && (
            <Card className="glass-strong card-float h-[700px] overflow-hidden">
              {outputs.length > 0 ? (
                <OutputGallery
                  outputs={outputs}
                  onOutputClick={handleOutputClick}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">No outputs yet. Agents will generate outputs as they complete tasks.</p>
                </div>
              )}
            </Card>
          )}

          {viewMode === 'communication' && (
            <Card className="glass-strong card-float h-[700px]">
              <CommunicationHub
                messages={chatMessages}
                agents={agents}
                onSendMessage={handleSendMessage}
              />
            </Card>
          )}

          {viewMode === 'audit' && (
            <Card className="glass-strong card-float h-[700px] overflow-hidden">
              {auditLog.length > 0 ? (
                <AuditLog entries={auditLog} autoScroll={true} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">No activity yet. Actions will be logged here.</p>
                </div>
              )}
            </Card>
          )}
        </motion.div>
      </div>

      <AgentDetailPanel
        agent={selectedAgent}
        onClose={() => setSelectedAgent(null)}
        onAction={handleAgentAction}
      />

      <OutputReviewPanel
        output={selectedOutput}
        onClose={() => setSelectedOutput(null)}
        onStatusChange={handleOutputStatusChange}
        onAddComment={handleAddComment}
        onResolveComment={handleResolveComment}
      />

      <ActivityFeed
        entries={auditLog}
        isOpen={activityFeedOpen}
        onClose={() => setActivityFeedOpen(false)}
      />

      <SmartOrchestration
        agents={agents}
        isOpen={orchestrationOpen}
        onClose={() => setOrchestrationOpen(false)}
        onAutoAssign={handleAutoAssign}
        onRebalance={handleRebalance}
      />

      <CelebrationToast toasts={celebrationToasts} onDismiss={dismissToast} />

      <motion.button
        onClick={() => setOrchestrationOpen(!orchestrationOpen)}
        className={cn(
          'fixed bottom-24 right-6 p-4 rounded-full shadow-lg transition-all z-30',
          orchestrationOpen
            ? 'bg-secondary hover:bg-secondary/80'
            : 'bg-primary hover:bg-primary/90 text-primary-foreground'
        )}
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.05 }}
      >
        <motion.div
          animate={orchestrationOpen ? {} : {
            rotate: [0, 15, -15, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            repeatDelay: 4,
          }}
        >
          <Brain className="w-6 h-6" />
        </motion.div>
      </motion.button>

      <FloatingMagneticButton
        onClick={() => setActivityFeedOpen(!activityFeedOpen)}
        isActive={activityFeedOpen}
        activityCount={auditLog.length}
      />
      </div>
    </ShaderBackground>
  );
}
