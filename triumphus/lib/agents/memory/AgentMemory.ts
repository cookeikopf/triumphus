/**
 * AgentMemory - Persistent memory system for agents
 * Provides episodic, semantic, and procedural memory capabilities
 * Enables agents to learn from experience and retain context
 */

import { db } from '@/lib/db'
import { z } from 'zod'

/**
 * Types of memory
 */
export enum MemoryType {
  EPISODIC = 'episodic',     // What happened (events, interactions)
  SEMANTIC = 'semantic',      // What we know (facts, knowledge)
  PROCEDURAL = 'procedural',  // How to do things (skills, methods)
  WORKING = 'working',        // Current context (temporary)
}

/**
 * Memory priority levels
 */
export enum MemoryPriority {
  CRITICAL = 0,  // Never forget
  HIGH = 1,      // Important to remember
  MEDIUM = 2,    // Useful to remember
  LOW = 3,       // Can be forgotten if needed
}

/**
 * Memory entry structure
 */
export interface MemoryEntry {
  id: string
  agentId: string
  projectId?: string
  type: MemoryType
  priority: MemoryPriority
  content: any
  embedding?: number[] // Vector embedding for similarity search
  metadata?: {
    source?: string
    timestamp?: string
    confidence?: number
    accessCount?: number
    lastAccessed?: string
    relatedMemories?: string[]
    consolidated?: boolean
    [key: string]: any // Allow additional properties
  }
  createdAt: Date
  expiresAt?: Date
}

/**
 * Memory search result
 */
export interface MemorySearchResult {
  memory: MemoryEntry
  relevance: number // 0-1 score
  reason?: string   // Why this memory was retrieved
}

/**
 * Agent Memory System
 */
export class AgentMemory {
  private agentId: string
  private projectId?: string
  private memoryCache: Map<string, MemoryEntry> = new Map()
  private workingMemory: Map<string, any> = new Map()
  private maxWorkingMemorySize = 20

  constructor(agentId: string, projectId?: string) {
    this.agentId = agentId
    this.projectId = projectId
    this.loadRecentMemories()
  }

  /**
   * Store a new memory
   */
  async store(
    type: MemoryType,
    content: any,
    priority: MemoryPriority = MemoryPriority.MEDIUM,
    metadata?: MemoryEntry['metadata']
  ): Promise<string> {
    const memoryId = `mem_${this.agentId}_${Date.now()}`

    const memory: MemoryEntry = {
      id: memoryId,
      agentId: this.agentId,
      projectId: this.projectId,
      type,
      priority,
      content,
      metadata: {
        ...metadata,
        timestamp: new Date().toISOString(),
        accessCount: 0
      },
      createdAt: new Date(),
      expiresAt: this.calculateExpiry(type, priority)
    }

    // Store in cache
    this.memoryCache.set(memoryId, memory)

    // Store in database
    await this.persistMemory(memory)

    // Update working memory if relevant
    if (type === MemoryType.WORKING || priority <= MemoryPriority.HIGH) {
      this.updateWorkingMemory(memoryId, content)
    }

    console.log(`[AgentMemory] Stored ${type} memory: ${memoryId}`)
    return memoryId
  }

  /**
   * Retrieve specific memory
   */
  async retrieve(memoryId: string): Promise<MemoryEntry | null> {
    // Check cache first
    if (this.memoryCache.has(memoryId)) {
      const memory = this.memoryCache.get(memoryId)!
      await this.updateAccessMetadata(memoryId)
      return memory
    }

    // Load from database
    const dbMemory = await this.loadMemoryFromDB(memoryId)
    if (dbMemory) {
      this.memoryCache.set(memoryId, dbMemory)
      await this.updateAccessMetadata(memoryId)
      return dbMemory
    }

    return null
  }

  /**
   * Search memories by relevance
   */
  async search(
    query: string | any,
    type?: MemoryType,
    limit: number = 10
  ): Promise<MemorySearchResult[]> {
    const memories = await this.loadMemories(type, limit * 2) // Load more for filtering

    // Score each memory by relevance
    const scored = memories.map(memory => {
      const relevance = this.calculateRelevance(query, memory)
      return {
        memory,
        relevance,
        reason: this.explainRelevance(query, memory, relevance)
      }
    })

    // Sort by relevance and return top results
    return scored
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, limit)
  }

  /**
   * Recall related memories
   */
  async recall(context: any, limit: number = 5): Promise<MemorySearchResult[]> {
    // Get recent episodic memories
    const episodic = await this.search(context, MemoryType.EPISODIC, Math.floor(limit / 2))

    // Get relevant semantic memories
    const semantic = await this.search(context, MemoryType.SEMANTIC, Math.floor(limit / 2))

    // Get applicable procedural memories
    const procedural = await this.search(context, MemoryType.PROCEDURAL, Math.ceil(limit / 2))

    // Combine and deduplicate
    const combined = [...episodic, ...semantic, ...procedural]
    const unique = this.deduplicateMemories(combined)

    // Return top results
    return unique.slice(0, limit)
  }

  /**
   * Learn from experience (consolidate memories)
   */
  async learn(experience: {
    action: string
    result: any
    success: boolean
    feedback?: string
  }): Promise<void> {
    // Store episodic memory of the experience
    await this.store(
      MemoryType.EPISODIC,
      experience,
      experience.success ? MemoryPriority.MEDIUM : MemoryPriority.HIGH,
      {
        source: 'experience',
        confidence: experience.success ? 0.8 : 0.3
      }
    )

    // Extract and store procedural knowledge if successful
    if (experience.success) {
      const procedure = this.extractProcedure(experience)
      if (procedure) {
        await this.store(
          MemoryType.PROCEDURAL,
          procedure,
          MemoryPriority.HIGH,
          {
            source: 'learned',
            confidence: 0.7
          }
        )
      }
    }

    // Update semantic knowledge
    const insights = this.extractInsights(experience)
    for (const insight of insights) {
      await this.store(
        MemoryType.SEMANTIC,
        insight,
        MemoryPriority.MEDIUM,
        {
          source: 'inferred',
          confidence: 0.6
        }
      )
    }

    console.log(`[AgentMemory] Learned from experience: ${experience.action}`)
  }

  /**
   * Forget old or irrelevant memories
   */
  async forget(threshold: Date = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)): Promise<number> {
    let forgotten = 0

    // Remove expired memories
    for (const [id, memory] of this.memoryCache.entries()) {
      if (memory.expiresAt && memory.expiresAt < new Date()) {
        this.memoryCache.delete(id)
        await this.deleteMemoryFromDB(id)
        forgotten++
      }
    }

    // Remove low-priority old memories
    const oldMemories = Array.from(this.memoryCache.values())
      .filter(m =>
        m.priority >= MemoryPriority.LOW &&
        m.createdAt < threshold &&
        (!m.metadata?.accessCount || m.metadata.accessCount < 3)
      )

    for (const memory of oldMemories) {
      this.memoryCache.delete(memory.id)
      await this.deleteMemoryFromDB(memory.id)
      forgotten++
    }

    console.log(`[AgentMemory] Forgot ${forgotten} memories`)
    return forgotten
  }

  /**
   * Get working memory (current context)
   */
  getWorkingMemory(): Map<string, any> {
    return this.workingMemory
  }

  /**
   * Clear working memory
   */
  clearWorkingMemory(): void {
    this.workingMemory.clear()
  }

  /**
   * Consolidate memories (compress and organize)
   */
  async consolidate(): Promise<void> {
    console.log('[AgentMemory] Starting memory consolidation...')

    // Find similar episodic memories
    const episodic = await this.loadMemories(MemoryType.EPISODIC, 100)
    const patterns = this.findPatterns(episodic)

    // Convert repeated patterns to procedural memories
    for (const pattern of patterns) {
      if (pattern.occurrences > 3) {
        await this.store(
          MemoryType.PROCEDURAL,
          pattern.procedure,
          MemoryPriority.HIGH,
          {
            source: 'consolidated',
            confidence: pattern.confidence
          }
        )

        // Mark original memories as consolidated
        for (const memId of pattern.sourceMemories) {
          const memory = await this.retrieve(memId)
          if (memory) {
            memory.metadata = {
              ...memory.metadata,
              consolidated: true
            }
            await this.updateMemoryInDB(memory)
          }
        }
      }
    }

    // Compress old episodic memories into summaries
    const oldEpisodic = episodic.filter(m =>
      m.createdAt < new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    )

    if (oldEpisodic.length > 10) {
      const summary = this.summarizeMemories(oldEpisodic)
      await this.store(
        MemoryType.SEMANTIC,
        summary,
        MemoryPriority.MEDIUM,
        {
          source: 'summary',
          confidence: 0.8
        }
      )

      // Remove detailed old memories
      for (const memory of oldEpisodic) {
        if (memory.priority >= MemoryPriority.MEDIUM) {
          await this.deleteMemoryFromDB(memory.id)
          this.memoryCache.delete(memory.id)
        }
      }
    }

    console.log('[AgentMemory] Memory consolidation complete')
  }

  /**
   * Private helper methods
   */

  private async loadRecentMemories(): Promise<void> {
    const recent = await this.loadMemories(undefined, 50)
    for (const memory of recent) {
      this.memoryCache.set(memory.id, memory)
    }
  }

  private updateWorkingMemory(key: string, value: any): void {
    this.workingMemory.set(key, value)

    // Maintain size limit
    if (this.workingMemory.size > this.maxWorkingMemorySize) {
      const firstKey = this.workingMemory.keys().next().value
      this.workingMemory.delete(firstKey)
    }
  }

  private calculateExpiry(type: MemoryType, priority: MemoryPriority): Date | undefined {
    const now = Date.now()
    const day = 24 * 60 * 60 * 1000

    // Critical memories never expire
    if (priority === MemoryPriority.CRITICAL) return undefined

    // Calculate expiry based on type and priority
    const expiryMap = {
      [MemoryType.WORKING]: 1 * day,
      [MemoryType.EPISODIC]: 30 * day,
      [MemoryType.SEMANTIC]: 90 * day,
      [MemoryType.PROCEDURAL]: 180 * day,
    }

    const priorityMultiplier = {
      [MemoryPriority.HIGH]: 3,
      [MemoryPriority.MEDIUM]: 1,
      [MemoryPriority.LOW]: 0.5,
    }

    const baseExpiry = expiryMap[type] || 30 * day
    const multiplier = priorityMultiplier[priority] || 1

    return new Date(now + baseExpiry * multiplier)
  }

  private calculateRelevance(query: any, memory: MemoryEntry): number {
    // Simple text-based relevance for now
    // In production, use vector embeddings and cosine similarity
    const queryStr = JSON.stringify(query).toLowerCase()
    const memoryStr = JSON.stringify(memory.content).toLowerCase()

    // Check for exact matches
    if (memoryStr.includes(queryStr)) return 1.0

    // Check for partial matches
    const queryWords = queryStr.split(/\W+/)
    const memoryWords = memoryStr.split(/\W+/)

    const matches = queryWords.filter(word =>
      word.length > 3 && memoryWords.includes(word)
    ).length

    const relevance = matches / Math.max(queryWords.length, 1)

    // Boost recent memories
    const recency = 1 - (Date.now() - memory.createdAt.getTime()) / (30 * 24 * 60 * 60 * 1000)
    const recencyBoost = Math.max(0, recency) * 0.2

    // Boost frequently accessed memories
    const accessBoost = Math.min(0.2, (memory.metadata?.accessCount || 0) * 0.02)

    return Math.min(1, relevance + recencyBoost + accessBoost)
  }

  private explainRelevance(query: any, memory: MemoryEntry, relevance: number): string {
    if (relevance > 0.8) return 'Highly relevant to current context'
    if (relevance > 0.5) return 'Related to query terms'
    if (relevance > 0.3) return 'Potentially useful context'
    return 'Weak connection'
  }

  private deduplicateMemories(memories: MemorySearchResult[]): MemorySearchResult[] {
    const seen = new Set<string>()
    return memories.filter(m => {
      if (seen.has(m.memory.id)) return false
      seen.add(m.memory.id)
      return true
    })
  }

  private extractProcedure(experience: any): any | null {
    // Extract reusable procedure from successful experience
    if (!experience.success) return null

    return {
      action: experience.action,
      steps: experience.steps || [],
      conditions: experience.conditions || {},
      expectedResult: experience.result,
      variations: []
    }
  }

  private extractInsights(experience: any): any[] {
    const insights = []

    // Extract key-value insights
    if (experience.result) {
      insights.push({
        type: 'outcome',
        action: experience.action,
        result: experience.result,
        success: experience.success
      })
    }

    // Extract patterns
    if (experience.feedback) {
      insights.push({
        type: 'feedback',
        content: experience.feedback,
        context: experience.action
      })
    }

    return insights
  }

  private findPatterns(memories: MemoryEntry[]): any[] {
    // Group similar memories
    const patterns: Map<string, any> = new Map()

    for (const memory of memories) {
      const key = this.getPatternKey(memory)
      if (!patterns.has(key)) {
        patterns.set(key, {
          procedure: memory.content,
          occurrences: 1,
          sourceMemories: [memory.id],
          confidence: 0.5
        })
      } else {
        const pattern = patterns.get(key)!
        pattern.occurrences++
        pattern.sourceMemories.push(memory.id)
        pattern.confidence = Math.min(1, pattern.confidence + 0.1)
      }
    }

    return Array.from(patterns.values())
  }

  private getPatternKey(memory: MemoryEntry): string {
    // Simple pattern key based on content structure
    const content = memory.content
    if (typeof content === 'object' && content.action) {
      return `action:${content.action}`
    }
    return `type:${memory.type}`
  }

  private summarizeMemories(memories: MemoryEntry[]): any {
    // Create summary of multiple memories
    const summary = {
      period: {
        from: memories[memories.length - 1]?.createdAt,
        to: memories[0]?.createdAt
      },
      events: memories.length,
      keyActions: this.extractKeyActions(memories),
      outcomes: this.extractOutcomes(memories),
      patterns: this.extractPatterns(memories)
    }

    return summary
  }

  private extractKeyActions(memories: MemoryEntry[]): string[] {
    const actions = new Set<string>()
    for (const memory of memories) {
      if (memory.content?.action) {
        actions.add(memory.content.action)
      }
    }
    return Array.from(actions)
  }

  private extractOutcomes(memories: MemoryEntry[]): any[] {
    return memories
      .filter(m => m.content?.result)
      .map(m => ({
        action: m.content.action,
        result: m.content.result,
        success: m.content.success
      }))
  }

  private extractPatterns(memories: MemoryEntry[]): string[] {
    const patterns = this.findPatterns(memories)
    return patterns
      .filter(p => p.occurrences > 2)
      .map(p => `${p.procedure.action || 'Unknown'} (${p.occurrences} times)`)
  }

  /**
   * Database operations (simplified for example)
   */

  private async persistMemory(memory: MemoryEntry): Promise<void> {
    // In production, store in vector database for similarity search
    // For now, store in regular database with JSON
    try {
      await db.message.create({
        data: {
          projectId: memory.projectId || '',
          agentId: memory.agentId,
          senderId: 'memory',
          senderName: 'Memory System',
          senderRole: 'system',
          content: JSON.stringify(memory),
          metadata: JSON.stringify({
            memoryId: memory.id,
            type: memory.type,
            priority: memory.priority
          })
        }
      })
    } catch (error) {
      console.error('[AgentMemory] Failed to persist memory:', error)
    }
  }

  private async loadMemoryFromDB(memoryId: string): Promise<MemoryEntry | null> {
    try {
      // Note: Prisma doesn't support 'contains' on Json fields
      // We need to search through all memory messages and filter in memory
      const records = await db.message.findMany({
        where: {
          senderId: 'memory'
        }
      })

      const record = records.find(r => {
        try {
          const metadata = r.metadata as any
          return metadata?.memoryId === memoryId
        } catch {
          return false
        }
      })

      if (record) {
        return JSON.parse(record.content) as MemoryEntry
      }
    } catch (error) {
      console.error('[AgentMemory] Failed to load memory:', error)
    }
    return null
  }

  private async loadMemories(type?: MemoryType, limit: number = 50): Promise<MemoryEntry[]> {
    try {
      const records = await db.message.findMany({
        where: {
          senderId: 'memory'
        },
        orderBy: { createdAt: 'desc' },
        take: type ? limit * 2 : limit // Fetch more if filtering by type
      })

      const memories = records
        .map(r => {
          try {
            return JSON.parse(r.content) as MemoryEntry
          } catch {
            return null
          }
        })
        .filter((m): m is MemoryEntry => m !== null)

      // Filter by type if specified
      if (type) {
        return memories.filter(m => m.type === type).slice(0, limit)
      }

      return memories
    } catch (error) {
      console.error('[AgentMemory] Failed to load memories:', error)
      return []
    }
  }

  private async updateAccessMetadata(memoryId: string): Promise<void> {
    const memory = this.memoryCache.get(memoryId)
    if (memory) {
      memory.metadata = {
        ...memory.metadata,
        accessCount: (memory.metadata?.accessCount || 0) + 1,
        lastAccessed: new Date().toISOString()
      }
      await this.updateMemoryInDB(memory)
    }
  }

  private async updateMemoryInDB(memory: MemoryEntry): Promise<void> {
    // Update memory in database
    // Implementation depends on your database schema
  }

  private async deleteMemoryFromDB(memoryId: string): Promise<void> {
    // Delete memory from database
    // Implementation depends on your database schema
  }
}

/**
 * Singleton memory manager for all agents
 */
export class MemoryManager {
  private static instance: MemoryManager
  private agentMemories: Map<string, AgentMemory> = new Map()

  static getInstance(): MemoryManager {
    if (!MemoryManager.instance) {
      MemoryManager.instance = new MemoryManager()
    }
    return MemoryManager.instance
  }

  getAgentMemory(agentId: string, projectId?: string): AgentMemory {
    const key = `${agentId}_${projectId || 'global'}`

    if (!this.agentMemories.has(key)) {
      this.agentMemories.set(key, new AgentMemory(agentId, projectId))
    }

    return this.agentMemories.get(key)!
  }

  async consolidateAll(): Promise<void> {
    console.log('[MemoryManager] Consolidating all agent memories...')
    for (const [key, memory] of this.agentMemories.entries()) {
      await memory.consolidate()
    }
  }

  async forgetOldMemories(): Promise<void> {
    console.log('[MemoryManager] Forgetting old memories across all agents...')
    for (const [key, memory] of this.agentMemories.entries()) {
      await memory.forget()
    }
  }
}

// Export singleton instance
export const memoryManager = MemoryManager.getInstance()