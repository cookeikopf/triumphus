'use client';

import { AgentTask } from '@/types/dashboard';
import { motion } from 'framer-motion';
import { Clock, AlertCircle, CheckCircle2, XCircle, Loader2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface TaskBoardProps {
  tasks: AgentTask[];
  onTaskClick?: (task: AgentTask) => void;
}

const columns = [
  {
    id: 'queued',
    title: 'Queued',
    status: 'queued' as const,
    icon: Clock,
    color: 'text-muted-foreground',
    bgColor: 'bg-secondary/20',
  },
  {
    id: 'in_progress',
    title: 'In Progress',
    status: 'in_progress' as const,
    icon: Loader2,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    id: 'blocked',
    title: 'Blocked',
    status: 'blocked' as const,
    icon: AlertCircle,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  {
    id: 'completed',
    title: 'Completed',
    status: 'completed' as const,
    icon: CheckCircle2,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    id: 'failed',
    title: 'Failed',
    status: 'failed' as const,
    icon: XCircle,
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
  },
];

const priorityColors = {
  low: 'text-muted-foreground',
  medium: 'text-blue-500',
  high: 'text-orange-500',
  critical: 'text-destructive',
};

export function TaskBoard({ tasks, onTaskClick }: TaskBoardProps) {
  const getTasksForColumn = (status: AgentTask['status']) => {
    return tasks.filter((task) => task.status === status);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {columns.map((column) => {
        const columnTasks = getTasksForColumn(column.status);
        const Icon = column.icon;

        return (
          <div key={column.id} className="flex flex-col">
            {/* Column Header */}
            <div className={cn('rounded-t-xl p-4 border-b-2', column.bgColor)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon
                    className={cn('w-5 h-5', column.color, column.status === 'in_progress' && 'animate-spin')}
                  />
                  <h3 className="font-heading font-semibold text-sm">{column.title}</h3>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {columnTasks.length}
                </Badge>
              </div>
            </div>

            {/* Column Content */}
            <div className="flex-1 glass border border-t-0 border-primary/20 rounded-b-xl p-4 space-y-3 min-h-[400px] overflow-y-auto">
              {columnTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-xs font-mono">No tasks</p>
                </div>
              ) : (
                columnTasks.map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className={cn(
                        'p-3 cursor-pointer transition-all duration-200',
                        'border-primary/20 hover:border-primary/40 hover:shadow-md',
                        'glass backdrop-blur-md'
                      )}
                      onClick={() => onTaskClick?.(task)}
                    >
                      {/* Task Header */}
                      <div className="mb-2">
                        <h4 className="text-sm font-semibold line-clamp-2 mb-1">
                          {task.title}
                        </h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {task.description}
                        </p>
                      </div>

                      {/* Progress Bar (for in-progress tasks) */}
                      {task.status === 'in_progress' && (
                        <div className="mb-3">
                          <div className="relative h-1.5 bg-secondary/50 rounded-full overflow-hidden">
                            <motion.div
                              className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-holo3 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${task.progress}%` }}
                              transition={{ duration: 0.5 }}
                            />
                          </div>
                          <p className="text-xs font-mono text-muted-foreground mt-1">
                            {task.progress}%
                          </p>
                        </div>
                      )}

                      {/* Task Footer */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Zap className={cn('w-3 h-3', priorityColors[task.priority])} />
                          <span className={cn('text-xs font-mono uppercase', priorityColors[task.priority])}>
                            {task.priority}
                          </span>
                        </div>

                        {task.estimatedDuration && task.status !== 'completed' && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                            <Clock className="w-3 h-3" />
                            {task.estimatedDuration}m
                          </div>
                        )}

                        {task.completedAt && (
                          <div className="text-xs text-muted-foreground font-mono">
                            {new Date(task.completedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>

                      {/* Dependencies Indicator */}
                      {task.dependencies && task.dependencies.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-primary/10">
                          <p className="text-xs text-muted-foreground font-mono">
                            Depends on {task.dependencies.length} task{task.dependencies.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      )}
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
