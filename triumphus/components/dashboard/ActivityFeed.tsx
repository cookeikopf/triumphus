'use client';

import { AuditLogEntry } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Info,
  XCircle,
  Activity,
  Zap,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useEffect, useRef } from 'react';

interface ActivityFeedProps {
  entries: AuditLogEntry[];
  isOpen: boolean;
  onClose: () => void;
}

const typeIcons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertCircle,
  error: XCircle,
};

const typeColors = {
  info: 'text-blue-500',
  success: 'text-green-500',
  warning: 'text-yellow-500',
  error: 'text-red-500',
};

const typeBgColors = {
  info: 'bg-blue-500/10',
  success: 'bg-green-500/10',
  warning: 'bg-yellow-500/10',
  error: 'bg-red-500/10',
};

export function ActivityFeed({ entries, isOpen, onClose }: ActivityFeedProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevEntriesLength = useRef(entries.length);

  // Auto-scroll to bottom when new entries are added
  useEffect(() => {
    if (entries.length > prevEntriesLength.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    prevEntriesLength.current = entries.length;
  }, [entries.length]);

  // Sort entries by timestamp, newest first
  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Get recent entries (last 50)
  const recentEntries = sortedEntries.slice(0, 50);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Side Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md glass border-l border-primary/20 z-50 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-primary/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <motion.div
                    className="p-2 rounded-lg bg-primary/10"
                    animate={{
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Activity className="w-5 h-5 text-primary" />
                  </motion.div>
                  <div>
                    <h2 className="text-xl font-heading font-bold">Live Activity Feed</h2>
                    <p className="text-xs text-muted-foreground font-mono">
                      Real-time agent updates
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-4 gap-2 mt-4">
                {[
                  { label: 'Total', count: entries.length, color: 'text-foreground' },
                  {
                    label: 'Success',
                    count: entries.filter((e) => e.type === 'success').length,
                    color: 'text-green-500',
                  },
                  {
                    label: 'Warning',
                    count: entries.filter((e) => e.type === 'warning').length,
                    color: 'text-yellow-500',
                  },
                  {
                    label: 'Error',
                    count: entries.filter((e) => e.type === 'error').length,
                    color: 'text-red-500',
                  },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <p className={cn('text-lg font-bold', stat.color)}>{stat.count}</p>
                    <p className="text-xs text-muted-foreground font-mono">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity List */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-3">
              {recentEntries.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-mono text-sm">No activity yet</p>
                  <p className="text-xs mt-2">Agent actions will appear here</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {recentEntries.map((entry, index) => {
                    const TypeIcon = typeIcons[entry.type];
                    const timeAgo = getTimeAgo(entry.timestamp);

                    return (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: 20, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -20, scale: 0.95 }}
                        transition={{ delay: index * 0.02 }}
                        layout
                      >
                        <Card
                          className={cn(
                            'p-3 glass border transition-all hover:border-primary/40',
                            typeBgColors[entry.type]
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <div className={cn('p-1.5 rounded-lg', typeBgColors[entry.type])}>
                              <TypeIcon className={cn('w-4 h-4', typeColors[entry.type])} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <div>
                                  <p className="text-xs font-mono font-semibold text-foreground">
                                    {entry.action}
                                  </p>
                                  <p className="text-xs text-muted-foreground font-mono">
                                    {entry.agentName}
                                  </p>
                                </div>
                                <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                                  {timeAgo}
                                </span>
                              </div>
                              <p className="text-xs text-foreground leading-relaxed">
                                {entry.details}
                              </p>
                              {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {Object.entries(entry.metadata).slice(0, 3).map(([key, value]) => (
                                    <Badge key={key} variant="outline" className="text-xs">
                                      {key}: {String(value)}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Pulse indicator for very recent items (< 5 seconds) */}
                          {Date.now() - new Date(entry.timestamp).getTime() < 5000 && (
                            <motion.div
                              className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary"
                              animate={{
                                scale: [1, 1.5, 1],
                                opacity: [1, 0.5, 1],
                              }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                            />
                          )}
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-primary/20 bg-background/95 backdrop-blur">
              <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                <Zap className="w-3.5 h-3.5 text-primary" />
                <span>Updates in real-time</span>
                <motion.div
                  className="ml-auto w-2 h-2 bg-green-500 rounded-full"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [1, 0.7, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Helper function to get time ago
function getTimeAgo(timestamp: Date): string {
  const now = Date.now();
  const diff = now - new Date(timestamp).getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  if (seconds > 5) return `${seconds}s ago`;
  return 'just now';
}
