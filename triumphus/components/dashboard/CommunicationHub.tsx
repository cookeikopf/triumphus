'use client';

import { useState, useRef, useEffect } from 'react';
import { ChatMessage, Agent } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Brain,
  Code,
  Megaphone,
  Palette,
  TrendingUp,
  Users,
  User,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface CommunicationHubProps {
  messages: ChatMessage[];
  agents: Agent[];
  onSendMessage: (content: string, isIntervention?: boolean) => void;
}

const roleIcons = {
  manager: Brain,
  developer: Code,
  marketer: Megaphone,
  designer: Palette,
  analyst: TrendingUp,
  coordinator: Users,
  user: User,
};

export function CommunicationHub({ messages, agents, onSendMessage }: CommunicationHubProps) {
  const [input, setInput] = useState('');
  const [isIntervention, setIsIntervention] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input.trim(), isIntervention);
      setInput('');
      setIsIntervention(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-primary/20">
        <h3 className="font-heading font-bold text-lg mb-2">Communication Hub</h3>
        <p className="text-xs text-muted-foreground font-mono">
          Monitor agent conversations and intervene when needed
        </p>
        <div className="flex gap-2 mt-3 flex-wrap">
          {agents.map((agent) => {
            const Icon = roleIcons[agent.role];
            return (
              <Badge key={agent.id} variant="outline" className="text-xs">
                <Icon className="w-3 h-3 mr-1" />
                {agent.name}
              </Badge>
            );
          })}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="font-mono text-sm">No messages yet</p>
              <p className="text-xs mt-2">Agents will communicate here as they work</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const Icon = roleIcons[message.senderRole] || User;
              const isUser = message.senderRole === 'user';

              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className={cn(
                    'flex gap-3',
                    isUser ? 'justify-end' : 'justify-start'
                  )}
                >
                  {!isUser && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                    </div>
                  )}

                  <div
                    className={cn(
                      'max-w-[70%] rounded-xl p-4',
                      isUser
                        ? 'bg-primary text-primary-foreground'
                        : 'glass border border-primary/20',
                      message.isIntervention && 'ring-2 ring-yellow-500/50'
                    )}
                  >
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className={cn(
                        'text-xs font-mono font-semibold uppercase',
                        isUser ? 'text-primary-foreground/80' : 'text-primary'
                      )}>
                        {message.senderName}
                      </span>
                      {message.isIntervention && (
                        <Badge variant="outline" className="text-xs bg-yellow-500/10 text-yellow-500 border-yellow-500/30">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          INTERVENTION
                        </Badge>
                      )}
                    </div>

                    {/* Content */}
                    <p className={cn(
                      'text-sm leading-relaxed whitespace-pre-wrap',
                      isUser ? 'text-primary-foreground' : 'text-foreground'
                    )}>
                      {message.content}
                    </p>

                    {/* Timestamp */}
                    <div className={cn(
                      'text-xs font-mono mt-2',
                      isUser ? 'text-primary-foreground/60' : 'text-muted-foreground'
                    )}>
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>

                  {isUser && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                        <User className="w-4 h-4 text-primary-foreground" />
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-primary/20">
        {/* Intervention Toggle */}
        <div className="mb-3">
          <label className="flex items-center gap-2 cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={isIntervention}
              onChange={(e) => setIsIntervention(e.target.checked)}
              className="w-4 h-4 rounded border-primary/30 bg-secondary text-primary focus:ring-2 focus:ring-primary"
            />
            <span className="text-xs font-mono text-muted-foreground">
              Send as <span className="text-yellow-500">INTERVENTION</span> (high priority)
            </span>
          </label>
        </div>

        {/* Input */}
        <div className={cn(
          'glass border rounded-xl p-2 transition-all',
          isIntervention
            ? 'border-yellow-500/50 ring-2 ring-yellow-500/20'
            : 'border-primary/30'
        )}>
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                isIntervention
                  ? "Send intervention message to all agents..."
                  : "Send message to agents..."
              }
              rows={2}
              className="flex-1 bg-transparent px-3 py-2 focus:outline-none text-sm resize-none"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className={cn(
                'p-3 rounded-lg transition-all flex-shrink-0',
                input.trim()
                  ? isIntervention
                    ? 'bg-yellow-500 text-black hover:scale-105'
                    : 'bg-primary text-primary-foreground hover:scale-105 glow'
                  : 'bg-secondary/50 text-muted-foreground cursor-not-allowed'
              )}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isIntervention && (
          <p className="text-xs text-yellow-500 font-mono mt-2 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Intervention messages pause all agents and require immediate attention
          </p>
        )}
      </div>
    </div>
  );
}
