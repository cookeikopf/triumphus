'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, Zap } from 'lucide-react'
import { Header } from '@/components/layout/Header'

interface Message {
  role: 'ai' | 'user'
  content: string
  timestamp: Date
}

interface ConversationPhase {
  name: string
  progress: number
}

const phases: ConversationPhase[] = [
  { name: 'Introduction', progress: 0 },
  { name: 'Business Concept', progress: 25 },
  { name: 'Market & Audience', progress: 50 },
  { name: 'Execution Strategy', progress: 75 },
  { name: 'Finalization', progress: 100 },
]

// Map backend phase strings to frontend phase indices
const phaseMap: Record<string, number> = {
  'discovery': 0,
  'vision': 1,
  'strategy': 2,
  'validation': 3,
  'synthesis': 4,
  'complete': 4,
}

export default function StartPage() {
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      content: "Hey there! I'm your AI Business Strategist. I'm here to help you build something amazing. Let's start with the basics - what business idea do you have in mind?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<number>(0)
  const [isComplete, setIsComplete] = useState(false)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // BULLETPROOF: Calculate current phase data with guaranteed fallback
  const currentPhaseData = React.useMemo(() => {
    const safePhaseIndex = Math.max(0, Math.min(4, currentPhase))
    const phaseData = phases[safePhaseIndex]
    // Triple safety: ensure we always have a valid object
    return phaseData ? { ...phaseData } : { name: 'Loading', progress: 0 }
  }, [currentPhase])

  // Extra safety: provide default values if currentPhaseData is somehow undefined
  const safeProgress = currentPhaseData?.progress ?? 0
  const safePhaseName = currentPhaseData?.name ?? 'Loading'

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [isLoading])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          conversationId,  // Pass the conversationId to maintain state
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Save conversationId for subsequent requests
      if (data.conversationId && !conversationId) {
        setConversationId(data.conversationId)
      }

      const aiMessage: Message = {
        role: 'ai',
        content: data.message,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])

      if (data.phase !== undefined) {
        // Convert string phase from backend to numeric index for frontend
        const phaseIndex = typeof data.phase === 'string'
          ? (phaseMap[data.phase] ?? 0)
          : data.phase
        setCurrentPhase(phaseIndex)
      }

      if (data.isComplete) {
        setIsComplete(true)
        // Wait a bit before redirecting
        setTimeout(() => {
          router.push(`/building/${data.conversationId}`)
        }, 2000)
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        role: 'ai',
        content: "Oops! Something went wrong. Let's try that again.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Header */}
      <Header showBack backHref="/" backLabel="Home" />

      {/* Cyber Grid Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-app opacity-90" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, hsl(var(--primary) / 0.1) 1px, transparent 1px),
              linear-gradient(to bottom, hsl(var(--primary) / 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="container mx-auto max-w-4xl px-6 py-8 flex flex-col h-screen">
        {/* Header with Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-heading font-bold text-primary flex items-center gap-2">
              <Sparkles className="w-6 h-6" />
              TRIUMPHUS
            </h1>
            <div className="text-sm font-mono text-muted-foreground">
              PHASE {currentPhase + 1}/5
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative">
            <div className="h-2 bg-secondary/30 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary via-holo3 to-holo4 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${safeProgress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <div className="flex justify-between mt-2">
              {phases.map((phase, idx) => (
                <div
                  key={phase.name}
                  className={`text-xs font-mono ${
                    idx <= currentPhase
                      ? 'text-primary font-semibold'
                      : 'text-muted-foreground'
                  }`}
                >
                  {phase.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-6 scroll-smooth">
          <AnimatePresence>
            {messages.map((message, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.3 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'glass border border-primary/20'
                  }`}
                >
                  {message.role === 'ai' && (
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-primary" />
                      <span className="text-xs font-mono font-semibold text-primary uppercase">
                        AI Strategist
                      </span>
                    </div>
                  )}
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                  <div className={`text-xs font-mono mt-2 ${
                    message.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="glass border border-primary/20 rounded-2xl px-6 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <motion.div
                      className="w-2 h-2 bg-primary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-primary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-primary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">
                    AI thinking...
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="relative">
          <div className="glass border border-primary/30 rounded-2xl p-2 glow">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={isComplete ? "Preparing your business..." : "Type your message..."}
                disabled={isLoading || isComplete}
                autoComplete="off"
                aria-label="Message input"
                className="flex-1 bg-transparent px-4 py-3 focus:outline-none text-foreground placeholder:text-muted-foreground"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading || isComplete}
                className={`p-3 rounded-xl transition-all ${
                  input.trim() && !isLoading && !isComplete
                    ? 'bg-primary text-primary-foreground hover:scale-105 glow'
                    : 'bg-secondary/50 text-muted-foreground cursor-not-allowed'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Trust indicator */}
          <div className="mt-4 text-center text-xs font-mono text-muted-foreground flex items-center justify-center gap-2">
            🔒
            <span>ENCRYPTED • SECURE • PRIVATE</span>
          </div>
        </div>
      </div>
    </div>
  )
}
