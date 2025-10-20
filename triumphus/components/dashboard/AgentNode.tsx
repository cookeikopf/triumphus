'use client';

import { Agent, AgentStatus } from '@/types/dashboard';
import { motion } from 'framer-motion';
import {
  Brain,
  Code,
  Megaphone,
  Palette,
  TrendingUp,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AgentNodeProps {
  agent: Agent;
  onClick: (agent: Agent) => void;
  isSelected?: boolean;
}

const roleIcons = {
  manager: Brain,
  developer: Code,
  marketer: Megaphone,
  designer: Palette,
  analyst: TrendingUp,
  coordinator: Users,
};

const statusConfig: Record<AgentStatus, {
  color: string;
  bgColor: string;
  icon: any;
  label: string;
}> = {
  idle: {
    color: 'text-muted-foreground',
    bgColor: 'bg-secondary',
    icon: Clock,
    label: 'Idle',
  },
  working: {
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    icon: Loader2,
    label: 'Working',
  },
  blocked: {
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    icon: AlertCircle,
    label: 'Blocked',
  },
  completed: {
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    icon: CheckCircle2,
    label: 'Completed',
  },
  failed: {
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
    icon: XCircle,
    label: 'Failed',
  },
};

export function AgentNode({ agent, onClick, isSelected = false }: AgentNodeProps) {
  const RoleIcon = roleIcons[agent.role] || Brain;
  const statusInfo = statusConfig[agent.status];
  const StatusIcon = statusInfo.icon;
  const isWorking = agent.status === 'working';

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className="relative"
    >
      {/* Pulsing glow effect for working agents */}
      {isWorking && (
        <>
          <motion.div
            className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary via-holo3 to-primary blur-xl opacity-50"
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.div
            className="absolute inset-0 rounded-xl"
            style={{
              background: 'linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)',
              backgroundSize: '200% 100%',
            }}
            animate={{
              backgroundPosition: ['0% 50%', '200% 50%', '0% 50%'],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        </>
      )}

      <div
        onClick={() => onClick(agent)}
        className={cn(
          'relative cursor-pointer rounded-xl transition-all duration-300',
          'glass backdrop-blur-md p-4 min-w-[240px]',
          isSelected
            ? 'border-2 border-primary shadow-lg shadow-primary/20 glow'
            : isWorking
            ? 'border-2 border-primary shadow-lg shadow-primary/30'
            : 'border-2 border-primary/20 hover:border-primary/40 hover:shadow-md',
          agent.isManager && 'ring-2 ring-primary/30'
        )}
      >
        {/* Manager Badge */}
        {agent.isManager && (
          <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-mono font-bold px-2 py-1 rounded-md">
            MANAGER
          </div>
        )}

        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <motion.div
            className={cn('p-2.5 rounded-lg', statusInfo.bgColor)}
            animate={isWorking ? {
              boxShadow: [
                '0 0 0 0 hsla(var(--primary) / 0.4)',
                '0 0 0 8px hsla(var(--primary) / 0)',
                '0 0 0 0 hsla(var(--primary) / 0)',
              ],
            } : {}}
            transition={{
              duration: 1.5,
              repeat: isWorking ? Infinity : 0,
              ease: 'easeOut',
            }}
          >
            <RoleIcon className={cn('w-5 h-5', statusInfo.color)} />
          </motion.div>
          <div className="flex-1 min-w-0">
            <h3 className="font-heading font-semibold text-sm truncate">
              {agent.name}
            </h3>
            <p className="text-xs text-muted-foreground uppercase font-mono">
              {agent.role}
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2 mb-3">
          <StatusIcon
            className={cn('w-4 h-4', statusInfo.color, agent.status === 'working' && 'animate-spin')}
          />
          <span className={cn('text-xs font-mono font-semibold', statusInfo.color)}>
            {statusInfo.label}
          </span>
        </div>

        {/* Current Task Progress */}
        {agent.currentTask && (
          <div className="space-y-2">
            <p className="text-xs text-foreground truncate">
              {agent.currentTask.title}
            </p>
            <div className="relative h-1.5 bg-secondary/50 rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-holo3 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${agent.currentTask.progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
              {/* Shimmer effect for working agents */}
              {isWorking && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  style={{ width: `${agent.currentTask.progress}%` }}
                  animate={{
                    x: ['-100%', '200%'],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              )}
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-muted-foreground">{agent.currentTask.progress}%</span>
              <span className="text-muted-foreground">
                {agent.tasks.filter(t => t.status === 'completed').length}/{agent.tasks.length} tasks
              </span>
            </div>
          </div>
        )}

        {/* Subordinate Count (for managers) */}
        {agent.isManager && agent.subordinates && agent.subordinates.length > 0 && (
          <div className="mt-3 pt-3 border-t border-primary/10">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Users className="w-3.5 h-3.5" />
              <span className="font-mono">
                Managing {agent.subordinates.length} agent{agent.subordinates.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        )}

        {/* Metrics (optional, shown on hover) */}
        <div className="mt-3 pt-3 border-t border-primary/10 grid grid-cols-2 gap-2 opacity-70">
          <div>
            <p className="text-xs text-muted-foreground font-mono">Success Rate</p>
            <p className="text-sm font-semibold text-foreground">
              {agent.metrics.successRate}%
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-mono">Tasks Done</p>
            <p className="text-sm font-semibold text-foreground">
              {agent.metrics.tasksCompleted}
            </p>
          </div>
        </div>
      </div>

      {/* Connection line indicator (for hierarchy view) */}
      {agent.managerId && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full h-8 w-0.5 bg-primary/30" />
      )}
    </motion.div>
  );
}
