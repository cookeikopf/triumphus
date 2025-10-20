'use client';

import { useState, useMemo } from 'react';
import { Agent, AgentTask } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Zap,
  AlertTriangle,
  CheckCircle2,
  X,
  RefreshCw,
  TrendingUp,
  Users,
  Link2,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SmartOrchestrationProps {
  agents: Agent[];
  isOpen: boolean;
  onClose: () => void;
  onAutoAssign?: () => void;
  onRebalance?: () => void;
}

export function SmartOrchestration({
  agents,
  isOpen,
  onClose,
  onAutoAssign,
  onRebalance,
}: SmartOrchestrationProps) {
  const [autoMode, setAutoMode] = useState(false);

  // Calculate orchestration insights
  const insights = useMemo(() => {
    const allTasks = agents.flatMap((a) => a.tasks);
    const queuedTasks = allTasks.filter((t) => t.status === 'queued');
    const blockedAgents = agents.filter((a) => a.status === 'blocked');

    // Detect task dependencies
    const dependencies = queuedTasks.map((task) => ({
      task,
      requiresAgent: agents.find((a) => {
        // Simple heuristic: match task type to agent role
        const taskLower = task.title.toLowerCase();
        return (
          (taskLower.includes('code') || taskLower.includes('develop')) &&
          a.role === 'developer'
        );
      }),
    }));

    // Workload balance
    const workloadBalance = agents.map((agent) => ({
      agent,
      currentLoad: agent.tasks.filter((t) => t.status === 'in_progress').length,
      capacity: 3, // Mock capacity
      availability: (3 - agent.tasks.filter((t) => t.status === 'in_progress').length) / 3,
    }));

    // Conflicts (agents with too many tasks)
    const overloadedAgents = workloadBalance.filter((w) => w.currentLoad >= w.capacity);

    // Bottlenecks
    const bottlenecks = agents.filter((a) => {
      const waitingTasks = a.tasks.filter((t) => t.status === 'queued').length;
      return waitingTasks > 2;
    });

    // Recommendations
    const recommendations = [];

    if (queuedTasks.length > 5) {
      recommendations.push({
        type: 'auto-assign',
        priority: 'high',
        message: `${queuedTasks.length} queued tasks ready for assignment`,
        action: 'Auto-assign tasks',
      });
    }

    if (overloadedAgents.length > 0) {
      recommendations.push({
        type: 'rebalance',
        priority: 'medium',
        message: `${overloadedAgents.length} agents are overloaded`,
        action: 'Rebalance workload',
      });
    }

    if (bottlenecks.length > 0) {
      recommendations.push({
        type: 'bottleneck',
        priority: 'high',
        message: `${bottlenecks.length} agents have bottlenecks`,
        action: 'Resolve bottlenecks',
      });
    }

    if (blockedAgents.length > 0) {
      recommendations.push({
        type: 'blocked',
        priority: 'critical',
        message: `${blockedAgents.length} agents are blocked`,
        action: 'Unblock agents',
      });
    }

    return {
      queuedTasks: queuedTasks.length,
      blockedAgents: blockedAgents.length,
      overloadedAgents: overloadedAgents.length,
      bottlenecks: bottlenecks.length,
      workloadBalance,
      recommendations,
    };
  }, [agents]);

  const priorityColors = {
    critical: 'text-red-500 bg-red-500/10 border-red-500/20',
    high: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    medium: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
    low: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-background border-l border-border z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border glass-strong">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Brain className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-heading font-bold text-foreground">
                    Smart Orchestration
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    AI-powered workflow optimization
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Auto mode toggle */}
                <button
                  onClick={() => setAutoMode(!autoMode)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-mono text-sm',
                    autoMode
                      ? 'bg-primary text-primary-foreground'
                      : 'glass hover:bg-secondary/50'
                  )}
                >
                  <Sparkles className="w-4 h-4" />
                  {autoMode ? 'Auto ON' : 'Auto OFF'}
                </button>

                <button
                  onClick={onClose}
                  className="p-2 rounded-lg glass hover:bg-secondary/50 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-strong rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                      <AlertTriangle className="w-4 h-4 text-blue-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Queued Tasks</span>
                  </div>
                  <p className="text-3xl font-bold font-mono text-foreground">
                    {insights.queuedTasks}
                  </p>
                </div>

                <div className="glass-strong rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-red-500/10">
                      <X className="w-4 h-4 text-red-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Blocked</span>
                  </div>
                  <p className="text-3xl font-bold font-mono text-foreground">
                    {insights.blockedAgents}
                  </p>
                </div>

                <div className="glass-strong rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-yellow-500/10">
                      <TrendingUp className="w-4 h-4 text-yellow-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Overloaded</span>
                  </div>
                  <p className="text-3xl font-bold font-mono text-foreground">
                    {insights.overloadedAgents}
                  </p>
                </div>

                <div className="glass-strong rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-orange-500/10">
                      <Link2 className="w-4 h-4 text-orange-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Bottlenecks</span>
                  </div>
                  <p className="text-3xl font-bold font-mono text-foreground">
                    {insights.bottlenecks}
                  </p>
                </div>
              </div>

              {/* AI Recommendations */}
              <div className="space-y-3">
                <h3 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  AI Recommendations
                </h3>

                {insights.recommendations.length === 0 ? (
                  <div className="glass-strong rounded-xl p-6 text-center">
                    <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      All systems running optimally!
                    </p>
                  </div>
                ) : (
                  insights.recommendations.map((rec, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        'glass-strong rounded-xl p-4 border-2',
                        priorityColors[rec.priority as keyof typeof priorityColors]
                      )}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-mono font-bold uppercase">
                              {rec.priority}
                            </span>
                          </div>
                          <p className="text-sm text-foreground mb-3">{rec.message}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (rec.type === 'auto-assign' && onAutoAssign) onAutoAssign();
                            if (rec.type === 'rebalance' && onRebalance) onRebalance();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-xs font-mono whitespace-nowrap"
                        >
                          {rec.action}
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Workload Balance */}
              <div className="space-y-3">
                <h3 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Workload Balance
                </h3>

                {insights.workloadBalance.map((wb) => (
                  <div key={wb.agent.id} className="glass-strong rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">
                          {wb.agent.name}
                        </h4>
                        <p className="text-xs text-muted-foreground uppercase font-mono">
                          {wb.agent.role}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-mono text-foreground">
                          {wb.currentLoad}/{wb.capacity} tasks
                        </p>
                        <p
                          className={cn(
                            'text-xs font-mono',
                            wb.availability > 0.5
                              ? 'text-green-500'
                              : wb.availability > 0.2
                              ? 'text-yellow-500'
                              : 'text-red-500'
                          )}
                        >
                          {Math.round(wb.availability * 100)}% available
                        </p>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        className={cn(
                          'absolute inset-y-0 left-0 rounded-full',
                          wb.currentLoad >= wb.capacity
                            ? 'bg-red-500'
                            : wb.currentLoad >= wb.capacity * 0.7
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        )}
                        initial={{ width: 0 }}
                        animate={{ width: `${(wb.currentLoad / wb.capacity) * 100}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <h3 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />
                  Quick Actions
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={onAutoAssign}
                    className="glass-strong rounded-xl p-4 hover:bg-secondary/50 transition-colors text-left group"
                  >
                    <Sparkles className="w-5 h-5 text-primary mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-sm font-semibold text-foreground">Auto-Assign Tasks</p>
                    <p className="text-xs text-muted-foreground">Based on expertise</p>
                  </button>

                  <button
                    onClick={onRebalance}
                    className="glass-strong rounded-xl p-4 hover:bg-secondary/50 transition-colors text-left group"
                  >
                    <RefreshCw className="w-5 h-5 text-primary mb-2 group-hover:rotate-180 transition-transform duration-500" />
                    <p className="text-sm font-semibold text-foreground">Rebalance Workload</p>
                    <p className="text-xs text-muted-foreground">Optimize distribution</p>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
