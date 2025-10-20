'use client';

import { useState } from 'react';
import { AgentOutput, OutputComment, OutputStatus } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  FileText,
  Code,
  Palette,
  Brain,
  Megaphone,
  DollarSign,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  AlertCircle,
  MoreVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface OutputReviewPanelProps {
  output: AgentOutput | null;
  onClose: () => void;
  onStatusChange: (outputId: string, status: OutputStatus) => void;
  onAddComment: (outputId: string, content: string, replyTo?: string) => void;
  onResolveComment: (outputId: string, commentId: string) => void;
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

export function OutputReviewPanel({
  output,
  onClose,
  onStatusChange,
  onAddComment,
  onResolveComment,
}: OutputReviewPanelProps) {
  const [comment, setComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'comments'>('preview');

  if (!output) return null;

  const TypeIcon = typeIcons[output.type];

  const handleSubmitComment = () => {
    if (comment.trim()) {
      onAddComment(output.id, comment.trim(), replyingTo || undefined);
      setComment('');
      setReplyingTo(null);
    }
  };

  const handleApprove = () => {
    onStatusChange(output.id, 'approved');
  };

  const handleRequestChanges = () => {
    onStatusChange(output.id, 'needs_changes');
  };

  // Sort comments: unresolved first, then by timestamp
  const sortedComments = [...output.comments].sort((a, b) => {
    if (a.isResolved === b.isResolved) {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    }
    return a.isResolved ? 1 : -1;
  });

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
          className="absolute right-0 top-0 h-full w-full max-w-4xl glass border-l border-primary/20 overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-primary/20">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4 flex-1">
                <div className={cn('p-3 rounded-xl bg-secondary/50')}>
                  <TypeIcon className={cn('w-6 h-6', typeColors[output.type])} />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-heading font-bold mb-1">{output.title}</h2>
                  <p className="text-sm text-muted-foreground mb-2">{output.description}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
                    <span>by {output.agentName}</span>
                    <span>•</span>
                    <span>Version {output.version}</span>
                    <span>•</span>
                    <span>{new Date(output.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleApprove}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-500 text-sm font-mono transition-colors"
              >
                <ThumbsUp className="w-4 h-4" />
                Approve
              </button>
              <button
                onClick={handleRequestChanges}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-sm font-mono transition-colors"
              >
                <ThumbsDown className="w-4 h-4" />
                Request Changes
              </button>
              {output.fileUrl && (
                <button
                  onClick={() => window.open(output.fileUrl, '_blank')}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-sm font-mono transition-colors ml-auto"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              )}
              {output.previewUrl && (
                <button
                  onClick={() => window.open(output.previewUrl, '_blank')}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground text-sm font-mono transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  Preview
                </button>
              )}
            </div>
          </div>

          {/* Metadata Bar */}
          <div className="px-6 py-3 border-b border-primary/20 bg-secondary/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6 text-xs font-mono">
                <div>
                  <span className="text-muted-foreground">TYPE: </span>
                  <span className="text-foreground capitalize">{output.type}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">STATUS: </span>
                  <Badge variant="outline" className="ml-1">
                    {output.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
                {output.metadata?.wordCount && (
                  <div>
                    <span className="text-muted-foreground">WORDS: </span>
                    <span className="text-foreground">{output.metadata.wordCount.toLocaleString()}</span>
                  </div>
                )}
                {output.metadata?.linesOfCode && (
                  <div>
                    <span className="text-muted-foreground">LINES: </span>
                    <span className="text-foreground">{output.metadata.linesOfCode.toLocaleString()}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-mono">{output.comments.length} comments</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-6 pt-4 border-b border-primary/20">
            <div className="flex gap-4">
              {[
                { id: 'preview', label: 'Preview', icon: Eye },
                { id: 'comments', label: 'Comments', icon: MessageSquare, count: output.comments.length },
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
                    {tab.count !== undefined && (
                      <Badge variant="secondary" className="text-xs">
                        {tab.count}
                      </Badge>
                    )}
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeOutputTab"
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
            {activeTab === 'preview' && (
              <div>
                {output.content ? (
                  <Card className="p-6 glass border-primary/20">
                    <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed">
                      {output.content}
                    </pre>
                  </Card>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="font-mono text-sm">No preview available</p>
                    <p className="text-xs mt-2">Use the download button to view the full file</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="space-y-4">
                {sortedComments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="font-mono text-sm">No comments yet</p>
                    <p className="text-xs mt-2">Be the first to leave feedback</p>
                  </div>
                ) : (
                  sortedComments.map((c) => (
                    <Card
                      key={c.id}
                      className={cn(
                        'p-4 glass border-primary/20',
                        c.isResolved && 'opacity-60'
                      )}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="font-semibold text-sm">{c.userName}</span>
                          <span className="text-xs text-muted-foreground font-mono ml-2">
                            {new Date(c.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {c.isResolved && (
                            <Badge variant="outline" className="text-xs text-green-500">
                              Resolved
                            </Badge>
                          )}
                          {!c.isResolved && (
                            <button
                              onClick={() => onResolveComment(output.id, c.id)}
                              className="text-xs text-muted-foreground hover:text-foreground font-mono"
                            >
                              Mark Resolved
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{c.content}</p>
                      <button
                        onClick={() => setReplyingTo(c.id)}
                        className="text-xs text-primary hover:underline font-mono mt-2"
                      >
                        Reply
                      </button>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Comment Input (fixed at bottom) */}
          <div className="p-6 border-t border-primary/20 bg-background/95 backdrop-blur">
            {replyingTo && (
              <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                <span>Replying to comment</span>
                <button
                  onClick={() => setReplyingTo(null)}
                  className="text-primary hover:underline"
                >
                  Cancel
                </button>
              </div>
            )}
            <div className="glass border border-primary/30 rounded-xl p-2">
              <div className="flex items-end gap-2">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      handleSubmitComment();
                    }
                  }}
                  placeholder="Leave a comment or feedback..."
                  rows={3}
                  className="flex-1 bg-transparent px-3 py-2 focus:outline-none text-sm resize-none"
                />
                <button
                  onClick={handleSubmitComment}
                  disabled={!comment.trim()}
                  className={cn(
                    'p-3 rounded-lg transition-all flex-shrink-0',
                    comment.trim()
                      ? 'bg-primary text-primary-foreground hover:scale-105'
                      : 'bg-secondary/50 text-muted-foreground cursor-not-allowed'
                  )}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-mono mt-2">
              Press Cmd/Ctrl + Enter to submit
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
