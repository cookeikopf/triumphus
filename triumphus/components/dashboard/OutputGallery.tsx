'use client';

import { AgentOutput, OutputStatus, OutputType } from '@/types/dashboard';
import { motion } from 'framer-motion';
import {
  FileText,
  Code,
  Palette,
  Brain,
  Megaphone,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Download,
  Eye,
  Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';

interface OutputGalleryProps {
  outputs: AgentOutput[];
  onOutputClick: (output: AgentOutput) => void;
}

const typeIcons = {
  document: FileText,
  code: Code,
  design: Palette,
  strategy: Brain,
  marketing: Megaphone,
  financial: DollarSign,
};

const typeColors = {
  document: 'text-blue-500',
  code: 'text-green-500',
  design: 'text-purple-500',
  strategy: 'text-orange-500',
  marketing: 'text-pink-500',
  financial: 'text-yellow-500',
};

const statusConfig: Record<OutputStatus, {
  label: string;
  color: string;
  bgColor: string;
  icon: any;
}> = {
  draft: {
    label: 'Draft',
    color: 'text-muted-foreground',
    bgColor: 'bg-secondary',
    icon: Clock,
  },
  pending_review: {
    label: 'Pending Review',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    icon: Eye,
  },
  needs_changes: {
    label: 'Needs Changes',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    icon: AlertCircle,
  },
  approved: {
    label: 'Approved',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    icon: CheckCircle2,
  },
  published: {
    label: 'Published',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    icon: CheckCircle2,
  },
};

export function OutputGallery({ outputs, onOutputClick }: OutputGalleryProps) {
  const [filterType, setFilterType] = useState<OutputType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<OutputStatus | 'all'>('all');

  const filteredOutputs = outputs.filter(output => {
    if (filterType !== 'all' && output.type !== filterType) return false;
    if (filterStatus !== 'all' && output.status !== filterStatus) return false;
    return true;
  });

  const stats = {
    total: outputs.length,
    draft: outputs.filter(o => o.status === 'draft').length,
    pending: outputs.filter(o => o.status === 'pending_review').length,
    approved: outputs.filter(o => o.status === 'approved').length,
    needsChanges: outputs.filter(o => o.status === 'needs_changes').length,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with Stats */}
      <div className="p-6 border-b border-primary/20">
        <h2 className="text-2xl font-heading font-bold mb-4">Agent Outputs & Deliverables</h2>

        {/* Stats Bar */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          <Card className="p-3 glass border-primary/20 text-center">
            <p className="text-xs text-muted-foreground font-mono mb-1">TOTAL</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </Card>
          <Card className="p-3 glass border-blue-500/20 text-center">
            <p className="text-xs text-blue-500 font-mono mb-1">PENDING REVIEW</p>
            <p className="text-2xl font-bold text-blue-500">{stats.pending}</p>
          </Card>
          <Card className="p-3 glass border-yellow-500/20 text-center">
            <p className="text-xs text-yellow-500 font-mono mb-1">NEEDS CHANGES</p>
            <p className="text-2xl font-bold text-yellow-500">{stats.needsChanges}</p>
          </Card>
          <Card className="p-3 glass border-green-500/20 text-center">
            <p className="text-xs text-green-500 font-mono mb-1">APPROVED</p>
            <p className="text-2xl font-bold text-green-500">{stats.approved}</p>
          </Card>
          <Card className="p-3 glass border-secondary/20 text-center">
            <p className="text-xs text-muted-foreground font-mono mb-1">DRAFT</p>
            <p className="text-2xl font-bold text-muted-foreground">{stats.draft}</p>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          {/* Type Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-mono transition-all',
                filterType === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'glass border border-primary/20 hover:border-primary/40'
              )}
            >
              All Types
            </button>
            {Object.keys(typeIcons).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type as OutputType)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-mono transition-all capitalize',
                  filterType === type
                    ? 'bg-primary text-primary-foreground'
                    : 'glass border border-primary/20 hover:border-primary/40'
                )}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => setFilterStatus('all')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-mono transition-all',
                filterStatus === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'glass border border-primary/20 hover:border-primary/40'
              )}
            >
              All Status
            </button>
            <button
              onClick={() => setFilterStatus('pending_review')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-mono transition-all',
                filterStatus === 'pending_review'
                  ? 'bg-blue-500 text-white'
                  : 'glass border border-primary/20 hover:border-primary/40'
              )}
            >
              Pending
            </button>
            <button
              onClick={() => setFilterStatus('needs_changes')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-mono transition-all',
                filterStatus === 'needs_changes'
                  ? 'bg-yellow-500 text-black'
                  : 'glass border border-primary/20 hover:border-primary/40'
              )}
            >
              Needs Changes
            </button>
          </div>
        </div>
      </div>

      {/* Output Cards Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredOutputs.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="font-mono text-sm">No outputs yet</p>
            <p className="text-xs mt-2">Agents will create deliverables as they work</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOutputs.map((output, index) => {
              const TypeIcon = typeIcons[output.type];
              const statusInfo = statusConfig[output.status];
              const StatusIcon = statusInfo.icon;

              return (
                <motion.div
                  key={output.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className={cn(
                      'p-4 glass cursor-pointer transition-all duration-200 h-full',
                      'border-primary/20 hover:border-primary/40 hover:shadow-lg hover:scale-[1.02]'
                    )}
                    onClick={() => onOutputClick(output)}
                  >
                    {/* Header */}
                    <div className="flex items-start gap-3 mb-3">
                      <div className={cn('p-2.5 rounded-lg bg-secondary/50')}>
                        <TypeIcon className={cn('w-5 h-5', typeColors[output.type])} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm truncate mb-1">{output.title}</h3>
                        <p className="text-xs text-muted-foreground font-mono">
                          by {output.agentName}
                        </p>
                      </div>
                      <Badge variant="outline" className={cn('text-xs', statusInfo.color)}>
                        {statusInfo.label}
                      </Badge>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                      {output.description}
                    </p>

                    {/* Tags */}
                    {output.tags && output.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {output.tags.slice(0, 3).map((tag, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {output.tags.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{output.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Metadata */}
                    {output.metadata && (
                      <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono mb-3">
                        {output.metadata.wordCount && (
                          <span>{output.metadata.wordCount.toLocaleString()} words</span>
                        )}
                        {output.metadata.linesOfCode && (
                          <span>{output.metadata.linesOfCode.toLocaleString()} lines</span>
                        )}
                        {output.metadata.fileSize && (
                          <span>{output.metadata.fileSize}</span>
                        )}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-primary/10">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          {output.comments.length}
                        </div>
                        <span>v{output.version}</span>
                      </div>
                      <div className="flex gap-1">
                        {output.previewUrl && (
                          <button
                            className="p-1.5 rounded hover:bg-secondary transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(output.previewUrl, '_blank');
                            }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {output.fileUrl && (
                          <button
                            className="p-1.5 rounded hover:bg-secondary transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(output.fileUrl, '_blank');
                            }}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Status Indicator */}
                    <div className={cn('mt-3 pt-3 border-t border-primary/10 flex items-center gap-2', statusInfo.color)}>
                      <StatusIcon className="w-4 h-4" />
                      <span className="text-xs font-mono font-semibold">
                        {statusInfo.label.toUpperCase()}
                      </span>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
