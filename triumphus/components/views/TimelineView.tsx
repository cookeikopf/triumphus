'use client';

import { useRef, useState, useEffect } from 'react';
import { Agent, AgentTask } from '@/types/dashboard';
import { motion } from 'framer-motion';
import { Clock, Calendar, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimelineViewProps {
  agents: Agent[];
  onTaskClick?: (task: AgentTask) => void;
  className?: string;
}

type TimeScale = 'hours' | 'days' | 'weeks';

const roleColors: Record<string, string> = {
  manager: '#3b82f6',
  developer: '#8b5cf6',
  marketer: '#ec4899',
  designer: '#f59e0b',
  analyst: '#10b981',
  coordinator: '#06b6d4',
};

const statusColors: Record<string, string> = {
  queued: '#6b7280',
  in_progress: '#3b82f6',
  review: '#f59e0b',
  completed: '#10b981',
  failed: '#ef4444',
};

export function TimelineView({ agents, onTaskClick, className }: TimelineViewProps) {
  const [timeScale, setTimeScale] = useState<TimeScale>('hours');
  const [scrollPosition, setScrollPosition] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Calculate timeline grid
  const getTimelineUnits = () => {
    switch (timeScale) {
      case 'hours':
        return Array.from({ length: 24 }, (_, i) => ({
          label: `${i}:00`,
          position: i * 100, // pixels
        }));
      case 'days':
        return Array.from({ length: 7 }, (_, i) => ({
          label: `Day ${i + 1}`,
          position: i * 200,
        }));
      case 'weeks':
        return Array.from({ length: 4 }, (_, i) => ({
          label: `Week ${i + 1}`,
          position: i * 300,
        }));
    }
  };

  const timelineUnits = getTimelineUnits();
  const totalWidth = timelineUnits[timelineUnits.length - 1].position + 100;

  // Calculate task position and width based on time
  const getTaskLayout = (task: AgentTask) => {
    const baseWidth = 150; // Default task width
    const progress = task.progress / 100;

    // Deterministic positioning based on task ID hash
    const hashCode = (str: string) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
      }
      return Math.abs(hash);
    };

    const taskHash = hashCode(task.id);
    const normalizedPosition = (taskHash % 1000) / 1000; // 0 to 1
    const startPosition = normalizedPosition * (totalWidth - baseWidth * 2);

    return {
      left: startPosition,
      width: baseWidth * (1 + progress * 0.5),
      progress,
    };
  };

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border/50 glass-strong">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <h3 className="font-heading font-semibold text-foreground">Timeline View</h3>
        </div>

        <div className="flex items-center gap-2">
          {/* Time scale selector */}
          <div className="flex items-center gap-1 glass rounded-lg p-1">
            {(['hours', 'days', 'weeks'] as TimeScale[]).map((scale) => (
              <button
                key={scale}
                onClick={() => setTimeScale(scale)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-xs font-mono transition-all',
                  timeScale === scale
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-secondary/50 text-muted-foreground'
                )}
              >
                {scale}
              </button>
            ))}
          </div>

          {/* Current time indicator */}
          <div className="flex items-center gap-2 glass rounded-lg px-3 py-1.5">
            <Clock className="w-4 h-4 text-primary" />
            <span className="text-xs font-mono text-foreground">
              {new Date(currentTime).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Timeline content */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-auto relative"
        onScroll={(e) => setScrollPosition(e.currentTarget.scrollLeft)}
      >
        {/* Timeline grid */}
        <div className="absolute top-0 left-0 right-0 h-12 border-b border-border/50 glass sticky top-0 z-10">
          <div className="relative h-full" style={{ width: totalWidth }}>
            {timelineUnits.map((unit, index) => (
              <div
                key={index}
                className="absolute top-0 bottom-0 flex flex-col justify-center px-3 border-l border-border/30"
                style={{ left: unit.position }}
              >
                <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                  {unit.label}
                </span>
              </div>
            ))}

            {/* Current time line */}
            <motion.div
              className="absolute top-0 bottom-0 w-0.5 bg-primary z-20"
              style={{
                left: `${((currentTime % (24 * 60 * 60 * 1000)) / (24 * 60 * 60 * 1000)) * totalWidth}px`,
              }}
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-b bg-primary text-primary-foreground text-xs font-mono whitespace-nowrap">
                NOW
              </div>
            </motion.div>
          </div>
        </div>

        {/* Agent swim lanes */}
        <div className="pt-12">
          {agents.map((agent, agentIndex) => {
            const agentColor = roleColors[agent.role] || '#3b82f6';

            return (
              <div
                key={agent.id}
                className={cn(
                  'relative border-b border-border/30 hover:bg-secondary/20 transition-colors',
                  agentIndex % 2 === 0 ? 'bg-background/50' : 'bg-background/30'
                )}
                style={{ minHeight: '100px' }}
              >
                {/* Agent label (sticky) */}
                <div className="absolute left-0 top-0 bottom-0 w-48 glass-strong border-r border-border/50 flex items-center px-4 z-10">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: agentColor }}
                    />
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">
                        {agent.name}
                      </h4>
                      <p className="text-xs font-mono text-muted-foreground uppercase">
                        {agent.role}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Task lane */}
                <div className="pl-48 relative" style={{ minHeight: '100px' }}>
                  <div className="relative" style={{ width: totalWidth }}>
                    {/* Vertical grid lines */}
                    {timelineUnits.map((unit, index) => (
                      <div
                        key={index}
                        className="absolute top-0 bottom-0 w-px bg-border/20"
                        style={{ left: unit.position }}
                      />
                    ))}

                    {/* Tasks */}
                    {agent.tasks.map((task, taskIndex) => {
                      const layout = getTaskLayout(task);
                      const statusColor = statusColors[task.status] || '#6b7280';

                      return (
                        <motion.div
                          key={task.id}
                          className="absolute cursor-pointer group"
                          style={{
                            left: layout.left,
                            width: layout.width,
                            top: `${taskIndex * 35 + 10}px`,
                            height: '30px',
                          }}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: taskIndex * 0.05 }}
                          whileHover={{ scale: 1.02, y: -2 }}
                          onClick={() => onTaskClick?.(task)}
                        >
                          <div
                            className="relative h-full rounded-lg overflow-hidden border-2 transition-all group-hover:shadow-lg"
                            style={{
                              backgroundColor: `${statusColor}20`,
                              borderColor: statusColor,
                            }}
                          >
                            {/* Progress fill */}
                            <motion.div
                              className="absolute inset-0 opacity-30"
                              style={{ backgroundColor: statusColor }}
                              initial={{ width: 0 }}
                              animate={{ width: `${layout.progress * 100}%` }}
                              transition={{ duration: 0.5 }}
                            />

                            {/* Task content */}
                            <div className="relative h-full flex items-center justify-between px-3">
                              <span className="text-xs font-medium text-foreground truncate flex-1">
                                {task.title}
                              </span>
                              <span
                                className="text-xs font-mono font-bold ml-2"
                                style={{ color: statusColor }}
                              >
                                {task.progress}%
                              </span>
                            </div>

                            {/* Hover tooltip */}
                            <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-20 pointer-events-none">
                              <div className="glass-strong rounded-lg p-3 min-w-[200px] shadow-xl border border-primary/20">
                                <h5 className="text-sm font-semibold text-foreground mb-1">
                                  {task.title}
                                </h5>
                                {task.description && (
                                  <p className="text-xs text-muted-foreground mb-2">
                                    {task.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <span
                                    className="px-2 py-0.5 rounded text-xs font-mono"
                                    style={{
                                      backgroundColor: `${statusColor}20`,
                                      color: statusColor,
                                    }}
                                  >
                                    {task.status}
                                  </span>
                                  {task.estimatedDuration && (
                                    <span className="text-xs text-muted-foreground">
                                      {task.estimatedDuration}m
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer stats */}
      <div className="flex items-center justify-between p-3 border-t border-border/50 glass-strong">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>Total Agents: <strong className="text-foreground">{agents.length}</strong></span>
          <span>Total Tasks: <strong className="text-foreground">{agents.reduce((sum, a) => sum + a.tasks.length, 0)}</strong></span>
          <span>In Progress: <strong className="text-primary">{agents.reduce((sum, a) => sum + a.tasks.filter(t => t.status === 'in_progress').length, 0)}</strong></span>
        </div>
      </div>
    </div>
  );
}
