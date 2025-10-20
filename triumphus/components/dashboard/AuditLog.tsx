'use client';

import { useEffect, useRef } from 'react';
import { AuditLogEntry } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Info,
  Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface AuditLogProps {
  entries: AuditLogEntry[];
  maxHeight?: string;
  autoScroll?: boolean;
}

const typeConfig = {
  info: {
    icon: Info,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
  },
  success: {
    icon: CheckCircle2,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
  },
  warning: {
    icon: AlertCircle,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20',
  },
  error: {
    icon: XCircle,
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
    borderColor: 'border-destructive/20',
  },
};

export function AuditLog({ entries, maxHeight = '600px', autoScroll = true }: AuditLogProps) {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [entries, autoScroll]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-primary/20">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            <h3 className="font-heading font-bold text-lg">Activity Log</h3>
          </div>
          <Badge variant="outline" className="font-mono text-xs">
            {entries.length} events
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground font-mono">
          Real-time audit trail of all agent activities
        </p>
      </div>

      {/* Log Entries */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-2"
        style={{ maxHeight }}
      >
        {entries.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="font-mono text-sm">No activity yet</p>
            <p className="text-xs mt-2">Events will appear here in real-time</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {entries.map((entry, index) => {
              const config = typeConfig[entry.type];
              const Icon = config.icon;

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.02 }}
                  className={cn(
                    'glass rounded-lg border-l-4 p-3',
                    config.borderColor
                  )}
                >
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={cn('p-2 rounded-lg flex-shrink-0', config.bgColor)}>
                      <Icon className={cn('w-4 h-4', config.color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <span className="text-sm font-semibold text-foreground">
                            {entry.agentName}
                          </span>
                          <span className="text-xs text-muted-foreground font-mono ml-2">
                            {entry.action}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono flex-shrink-0">
                          {new Date(entry.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground">{entry.details}</p>

                      {/* Metadata */}
                      {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                        <div className="mt-2 pt-2 border-t border-primary/10">
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(entry.metadata).map(([key, value]) => (
                              <span
                                key={key}
                                className="text-xs font-mono text-muted-foreground"
                              >
                                <span className="text-primary">{key}:</span>{' '}
                                {String(value)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
        <div ref={logEndRef} />
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-primary/20">
        <div className="grid grid-cols-4 gap-4 text-center">
          {Object.entries(typeConfig).map(([type, config]) => {
            const count = entries.filter((e) => e.type === type).length;
            const Icon = config.icon;
            return (
              <div key={type}>
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Icon className={cn('w-4 h-4', config.color)} />
                  <span className={cn('text-lg font-bold', config.color)}>{count}</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono uppercase">
                  {type}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
