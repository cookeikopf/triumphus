'use client';

import { useState } from 'react';
import { Agent, AgentTask, ChatMessage } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Brain,
  Code,
  Megaphone,
  Palette,
  TrendingUp,
  Users,
  Play,
  Pause,
  RotateCcw,
  XCircle,
  MessageSquare,
  Send,
  History,
  Clock,
  CheckCircle2,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AgentDetailPanelProps {
  agent: Agent | null;
  onClose: () => void;
  onAction: (action: string, agentId: string, data?: any) => void;
}

const roleIcons = {
  manager: Brain,
  developer: Code,
  marketer: Megaphone,
  designer: Palette,
  analyst: TrendingUp,
  coordinator: Users,
};

export function AgentDetailPanel({ agent, onClose, onAction }: AgentDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<'tasks' | 'chat' | 'history'>('tasks');
  const [message, setMessage] = useState('');

  if (!agent) return null;

  const RoleIcon = roleIcons[agent.role] || Brain;

  const handleSendMessage = () => {
    if (message.trim()) {
      onAction('send_message', agent.id, { content: message });
      setMessage('');
    }
  };

  const getTaskStatusColor = (status: AgentTask['status']) => {
    const colors = {
      queued: 'text-muted-foreground',
      in_progress: 'text-primary',
      completed: 'text-green-500',
      blocked: 'text-yellow-500',
      failed: 'text-destructive',
    };
    return colors[status];
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="absolute right-0 top-0 h-full w-full max-w-2xl glass border-l border-primary/20 overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-primary/20">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <RoleIcon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-heading font-bold">{agent.name}</h2>
                  <p className="text-sm text-muted-foreground uppercase font-mono mt-1">
                    {agent.role}
                  </p>
                  {agent.isManager && (
                    <Badge className="mt-2">MANAGER</Badge>
                  )}
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-muted-foreground mb-4">{agent.description}</p>

            {/* Quick Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => onAction('restart', agent.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-sm font-mono transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
              <button
                onClick={() => onAction('pause', agent.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground text-sm font-mono transition-colors"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
              <button
                onClick={() => onAction('cancel', agent.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive text-sm font-mono transition-colors"
              >
                <XCircle className="w-4 h-4" />
                Cancel Task
              </button>
            </div>
          </div>

          {/* Metrics Bar */}
          <div className="px-6 py-4 border-b border-primary/20 grid grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground font-mono mb-1">SUCCESS RATE</p>
              <p className="text-lg font-bold text-foreground">{agent.metrics.successRate}%</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-mono mb-1">COMPLETED</p>
              <p className="text-lg font-bold text-foreground">{agent.metrics.tasksCompleted}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-mono mb-1">AVG TIME</p>
              <p className="text-lg font-bold text-foreground">{agent.metrics.averageTaskTime}m</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-mono mb-1">TOKENS</p>
              <p className="text-lg font-bold text-foreground">
                {(agent.metrics.tokensUsed / 1000).toFixed(1)}k
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-6 pt-4 border-b border-primary/20">
            <div className="flex gap-4">
              {[
                { id: 'tasks', label: 'Tasks', icon: CheckCircle2 },
                { id: 'chat', label: 'Chat', icon: MessageSquare },
                { id: 'history', label: 'History', icon: History },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 font-mono text-sm transition-colors relative',
                      activeTab === tab.id
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'tasks' && (
              <div className="space-y-4">
                {agent.tasks.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="font-mono text-sm">No tasks assigned yet</p>
                  </div>
                ) : (
                  agent.tasks.map((task) => (
                    <Card key={task.id} className="p-4 glass border-primary/20">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm mb-1">{task.title}</h4>
                          <p className="text-xs text-muted-foreground">{task.description}</p>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn('font-mono text-xs', getTaskStatusColor(task.status))}
                        >
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </div>

                      {/* Progress Bar */}
                      {task.status === 'in_progress' && (
                        <div className="space-y-2">
                          <div className="relative h-2 bg-secondary/50 rounded-full overflow-hidden">
                            <motion.div
                              className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-holo3 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${task.progress}%` }}
                              transition={{ duration: 0.5 }}
                            />
                          </div>
                          <div className="flex justify-between text-xs font-mono text-muted-foreground">
                            <span>{task.progress}% complete</span>
                            {task.estimatedDuration && (
                              <span>{task.estimatedDuration} min remaining</span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Priority & Metadata */}
                      <div className="flex items-center gap-4 mt-3 text-xs font-mono text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" />
                          {task.priority}
                        </div>
                        {task.startedAt && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(task.startedAt).toLocaleTimeString()}
                          </div>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="flex flex-col h-full">
                <div className="flex-1 space-y-4 mb-4">
                  {/* Mock chat messages - would be populated from real data */}
                  <div className="glass p-3 rounded-lg border border-primary/20">
                    <div className="flex items-center gap-2 mb-2">
                      <RoleIcon className="w-4 h-4 text-primary" />
                      <span className="text-xs font-mono text-primary">{agent.name}</span>
                    </div>
                    <p className="text-sm">Task started: {agent.currentTask?.title}</p>
                    <span className="text-xs text-muted-foreground font-mono mt-1 block">
                      {new Date(agent.lastActive).toLocaleTimeString()}
                    </span>
                  </div>
                </div>

                {/* Chat Input */}
                <div className="glass border border-primary/30 rounded-xl p-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Send message to agent..."
                      className="flex-1 bg-transparent px-3 py-2 focus:outline-none text-sm"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!message.trim()}
                      className={cn(
                        'p-2 rounded-lg transition-all',
                        message.trim()
                          ? 'bg-primary text-primary-foreground hover:scale-105'
                          : 'bg-secondary/50 text-muted-foreground cursor-not-allowed'
                      )}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-3">
                {/* Mock history - would be populated from audit log */}
                <div className="text-center py-12 text-muted-foreground">
                  <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-mono text-sm">No history available yet</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
