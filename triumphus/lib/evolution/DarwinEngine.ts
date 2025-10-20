/**
 * DarwinEngine - Evolutionary strategy optimization
 * Uses genetic algorithms to evolve and improve strategies over time
 * Natural selection for business strategies!
 */

import { EventEmitter } from 'events'
import { simulationSandbox, Scenario, SimulationResult } from '@/lib/simulation/SimulationSandbox'
import { memoryManager, MemoryType, MemoryPriority } from '@/lib/agents/memory/AgentMemory'
import { ExecutionContext } from '@/lib/execution/ExecutionLayer'

/**
 * Strategy DNA - Genetic representation of a strategy
 */
export interface StrategyDNA {
  id: string
  genes: Gene[]
  generation: number
  fitness: number // 0-1, higher is better
  metadata: {
    parent1Id?: string
    parent2Id?: string
    mutationRate: number
    createdAt: Date
    testedAt?: Date
  }
}

/**
 * Gene - Individual trait of a strategy
 */
export interface Gene {
  trait: string // e.g., "pricing", "messaging", "timing", "platform"
  value: any
  weight: number // Importance of this gene, 0-1
  mutable: boolean // Can this gene mutate?
}

/**
 * Evolution configuration
 */
export interface EvolutionConfig {
  populationSize: number
  generationLimit: number
  mutationRate: number
  crossoverRate: number
  elitismRate: number // Percentage of top performers to preserve
  convergenceThreshold: number // Stop when fitness plateaus
  fitnessFunction: (dna: StrategyDNA, result: SimulationResult) => number
}

/**
 * Generation result
 */
export interface GenerationResult {
  generation: number
  population: StrategyDNA[]
  bestStrategy: StrategyDNA
  averageFitness: number
  improvementRate: number
  converged: boolean
  insights: string[]
}

/**
 * Evolution summary
 */
export interface EvolutionSummary {
  totalGenerations: number
  finalBestFitness: number
  improvementOverTime: number[]
  bestStrategy: StrategyDNA
  convergenceGeneration?: number
  totalStrategiesTested: number
  successfulMutations: number
  successfulCrossovers: number
}

/**
 * Darwin Engine - Evolutionary optimizer
 */
export class DarwinEngine extends EventEmitter {
  private populations: Map<string, StrategyDNA[]> = new Map()
  private evolutionHistory: Map<string, GenerationResult[]> = new Map()
  private activeEvolutions: Set<string> = new Set()

  /**
   * Evolve a strategy over multiple generations
   */
  async evolveStrategy(
    initialStrategy: Scenario,
    context: ExecutionContext,
    config: Partial<EvolutionConfig> = {}
  ): Promise<EvolutionSummary> {
    const evolutionId = `evo_${initialStrategy.id}_${Date.now()}`

    // Default configuration
    const fullConfig: EvolutionConfig = {
      populationSize: config.populationSize || 20,
      generationLimit: config.generationLimit || 10,
      mutationRate: config.mutationRate || 0.2,
      crossoverRate: config.crossoverRate || 0.7,
      elitismRate: config.elitismRate || 0.1,
      convergenceThreshold: config.convergenceThreshold || 0.95,
      fitnessFunction: config.fitnessFunction || this.defaultFitnessFunction
    }

    console.log(`[DarwinEngine] Starting evolution ${evolutionId}`)
    console.log(`[DarwinEngine] Population: ${fullConfig.populationSize}, Generations: ${fullConfig.generationLimit}`)

    this.activeEvolutions.add(evolutionId)

    try {
      // Initialize population
      let population = await this.initializePopulation(
        initialStrategy,
        fullConfig.populationSize,
        context
      )

      this.populations.set(evolutionId, population)
      this.evolutionHistory.set(evolutionId, [])

      let previousBestFitness = 0
      let convergenceGeneration: number | undefined
      let successfulMutations = 0
      let successfulCrossovers = 0

      // Evolve over generations
      for (let generation = 1; generation <= fullConfig.generationLimit; generation++) {
        console.log(`[DarwinEngine] Generation ${generation}/${fullConfig.generationLimit}`)

        // Evaluate fitness
        await this.evaluatePopulation(population, context, fullConfig.fitnessFunction)

        // Sort by fitness
        population.sort((a, b) => b.fitness - a.fitness)

        const bestStrategy = population[0]
        const averageFitness = population.reduce((sum, dna) => sum + dna.fitness, 0) / population.length

        console.log(`[DarwinEngine] Best fitness: ${bestStrategy.fitness.toFixed(3)}, Average: ${averageFitness.toFixed(3)}`)

        // Check for convergence
        const improvementRate = previousBestFitness > 0
          ? (bestStrategy.fitness - previousBestFitness) / previousBestFitness
          : 1

        const converged = bestStrategy.fitness >= fullConfig.convergenceThreshold ||
                         (improvementRate < 0.01 && generation > 3)

        if (converged && !convergenceGeneration) {
          convergenceGeneration = generation
          console.log(`[DarwinEngine] Converged at generation ${generation}`)
        }

        // Generate insights
        const insights = this.generateInsights(population, generation)

        // Store generation result
        const genResult: GenerationResult = {
          generation,
          population: [...population],
          bestStrategy,
          averageFitness,
          improvementRate,
          converged,
          insights
        }

        this.evolutionHistory.get(evolutionId)!.push(genResult)
        this.emit('generation:complete', genResult)

        // Stop if converged
        if (converged && generation > fullConfig.generationLimit * 0.5) {
          console.log('[DarwinEngine] Early termination due to convergence')
          break
        }

        // Create next generation
        if (generation < fullConfig.generationLimit) {
          const nextGen = await this.createNextGeneration(
            population,
            fullConfig,
            context
          )

          // Track successes
          const newSuccesses = this.countSuccesses(population, nextGen)
          successfulMutations += newSuccesses.mutations
          successfulCrossovers += newSuccesses.crossovers

          population = nextGen
        }

        previousBestFitness = bestStrategy.fitness
      }

      // Create summary
      const history = this.evolutionHistory.get(evolutionId)!
      const summary: EvolutionSummary = {
        totalGenerations: history.length,
        finalBestFitness: history[history.length - 1].bestStrategy.fitness,
        improvementOverTime: history.map(h => h.bestStrategy.fitness),
        bestStrategy: history[history.length - 1].bestStrategy,
        convergenceGeneration,
        totalStrategiesTested: history.length * fullConfig.populationSize,
        successfulMutations,
        successfulCrossovers
      }

      // Store winning strategy in memory
      await this.preserveWinningStrategy(summary.bestStrategy, context)

      console.log(`[DarwinEngine] Evolution complete!`)
      console.log(`[DarwinEngine] Final fitness: ${summary.finalBestFitness.toFixed(3)}`)

      this.emit('evolution:complete', summary)
      return summary

    } finally {
      this.activeEvolutions.delete(evolutionId)
    }
  }

  /**
   * Initialize population with variations of the base strategy
   */
  private async initializePopulation(
    baseStrategy: Scenario,
    size: number,
    context: ExecutionContext
  ): Promise<StrategyDNA[]> {
    const population: StrategyDNA[] = []

    // Convert base strategy to DNA
    const baseDNA = this.strategyToDNA(baseStrategy)
    population.push(baseDNA)

    // Create variations
    for (let i = 1; i < size; i++) {
      const variation = this.mutate(baseDNA, 0.3) // Higher initial mutation rate for diversity
      variation.id = `${baseDNA.id}_var${i}`
      variation.generation = 0
      population.push(variation)
    }

    return population
  }

  /**
   * Convert scenario to DNA representation
   */
  private strategyToDNA(strategy: Scenario): StrategyDNA {
    const genes: Gene[] = []

    // Extract genes from scenario variables
    Object.entries(strategy.variables).forEach(([key, value]) => {
      genes.push({
        trait: key,
        value,
        weight: 0.5, // Default weight
        mutable: true
      })
    })

    // Add action configuration as genes
    strategy.actions.forEach((action, index) => {
      genes.push({
        trait: `action_${index}_params`,
        value: action.params,
        weight: 0.7,
        mutable: true
      })
    })

    return {
      id: `dna_${strategy.id}_${Date.now()}`,
      genes,
      generation: 0,
      fitness: 0,
      metadata: {
        mutationRate: 0.2,
        createdAt: new Date()
      }
    }
  }

  /**
   * Convert DNA back to a testable scenario
   */
  private dnaToStrategy(dna: StrategyDNA, baseStrategy: Scenario): Scenario {
    const variables: Record<string, any> = {}
    const actions = [...baseStrategy.actions]

    dna.genes.forEach(gene => {
      if (gene.trait.startsWith('action_')) {
        // Update action parameters
        const index = parseInt(gene.trait.split('_')[1])
        if (actions[index]) {
          actions[index] = {
            ...actions[index],
            params: gene.value
          }
        }
      } else {
        // Regular variable
        variables[gene.trait] = gene.value
      }
    })

    return {
      ...baseStrategy,
      id: dna.id,
      variables: { ...baseStrategy.variables, ...variables },
      actions
    }
  }

  /**
   * Evaluate fitness of population
   */
  private async evaluatePopulation(
    population: StrategyDNA[],
    context: ExecutionContext,
    fitnessFunction: EvolutionConfig['fitnessFunction']
  ): Promise<void> {
    // Evaluate in batches to avoid overwhelming the system
    const batchSize = 5
    const baseStrategy: Scenario = {
      id: 'evaluation',
      name: 'Fitness Evaluation',
      description: 'Evaluating strategy fitness',
      actions: [],
      variables: {}
    }

    for (let i = 0; i < population.length; i += batchSize) {
      const batch = population.slice(i, i + batchSize)

      const evaluations = await Promise.all(
        batch.map(async (dna) => {
          // Skip if already tested
          if (dna.metadata.testedAt) {
            return null
          }

          const strategy = this.dnaToStrategy(dna, baseStrategy)
          const result = await simulationSandbox.runSimulation(strategy, context)

          dna.fitness = fitnessFunction(dna, result)
          dna.metadata.testedAt = new Date()

          return { dna, result }
        })
      )
    }
  }

  /**
   * Default fitness function
   */
  private defaultFitnessFunction(dna: StrategyDNA, result: SimulationResult): number {
    let fitness = 0

    // Success probability (40% weight)
    fitness += result.confidence * 0.4

    // Cost efficiency (20% weight)
    const costScore = Math.max(0, 1 - (result.estimatedResources.cost / 10))
    fitness += costScore * 0.2

    // Time efficiency (20% weight)
    const timeScore = Math.max(0, 1 - (result.estimatedResources.time / 300))
    fitness += timeScore * 0.2

    // Risk aversion (20% weight)
    const riskScore = Math.max(0, 1 - (result.risks.length / 10))
    fitness += riskScore * 0.2

    return Math.min(1, fitness)
  }

  /**
   * Create next generation using selection, crossover, and mutation
   */
  private async createNextGeneration(
    currentGeneration: StrategyDNA[],
    config: EvolutionConfig,
    context: ExecutionContext
  ): Promise<StrategyDNA[]> {
    const nextGen: StrategyDNA[] = []
    const generation = currentGeneration[0].generation + 1

    // Elitism - preserve top performers
    const eliteCount = Math.ceil(config.populationSize * config.elitismRate)
    const elite = currentGeneration.slice(0, eliteCount)
    nextGen.push(...elite.map(dna => ({
      ...dna,
      id: `${dna.id}_gen${generation}`,
      generation,
      metadata: { ...dna.metadata, testedAt: undefined }
    })))

    // Fill rest with crossover and mutation
    while (nextGen.length < config.populationSize) {
      if (Math.random() < config.crossoverRate && nextGen.length < config.populationSize - 1) {
        // Crossover - combine two parents
        const parent1 = this.selectParent(currentGeneration)
        const parent2 = this.selectParent(currentGeneration)
        const children = this.crossover(parent1, parent2, generation)

        nextGen.push(...children.slice(0, config.populationSize - nextGen.length))
      } else {
        // Mutation only
        const parent = this.selectParent(currentGeneration)
        const mutant = this.mutate(parent, config.mutationRate)
        mutant.id = `${parent.id}_mut${generation}`
        mutant.generation = generation
        mutant.metadata.testedAt = undefined

        nextGen.push(mutant)
      }
    }

    return nextGen.slice(0, config.populationSize)
  }

  /**
   * Select parent using tournament selection
   */
  private selectParent(population: StrategyDNA[], tournamentSize: number = 3): StrategyDNA {
    const tournament: StrategyDNA[] = []

    for (let i = 0; i < tournamentSize; i++) {
      const random = Math.floor(Math.random() * population.length)
      tournament.push(population[random])
    }

    return tournament.sort((a, b) => b.fitness - a.fitness)[0]
  }

  /**
   * Crossover - combine genes from two parents
   */
  private crossover(parent1: StrategyDNA, parent2: StrategyDNA, generation: number): StrategyDNA[] {
    const child1Genes: Gene[] = []
    const child2Genes: Gene[] = []

    const maxLength = Math.max(parent1.genes.length, parent2.genes.length)

    for (let i = 0; i < maxLength; i++) {
      if (Math.random() < 0.5) {
        if (parent1.genes[i]) child1Genes.push({ ...parent1.genes[i] })
        if (parent2.genes[i]) child2Genes.push({ ...parent2.genes[i] })
      } else {
        if (parent2.genes[i]) child1Genes.push({ ...parent2.genes[i] })
        if (parent1.genes[i]) child2Genes.push({ ...parent1.genes[i] })
      }
    }

    return [
      {
        id: `${parent1.id}_x_${parent2.id}_c1`,
        genes: child1Genes,
        generation,
        fitness: 0,
        metadata: {
          parent1Id: parent1.id,
          parent2Id: parent2.id,
          mutationRate: (parent1.metadata.mutationRate + parent2.metadata.mutationRate) / 2,
          createdAt: new Date()
        }
      },
      {
        id: `${parent1.id}_x_${parent2.id}_c2`,
        genes: child2Genes,
        generation,
        fitness: 0,
        metadata: {
          parent1Id: parent1.id,
          parent2Id: parent2.id,
          mutationRate: (parent1.metadata.mutationRate + parent2.metadata.mutationRate) / 2,
          createdAt: new Date()
        }
      }
    ]
  }

  /**
   * Mutate strategy DNA
   */
  private mutate(dna: StrategyDNA, mutationRate: number): StrategyDNA {
    const mutatedGenes = dna.genes.map(gene => {
      if (!gene.mutable || Math.random() > mutationRate) {
        return { ...gene }
      }

      // Mutate the value based on type
      const mutatedValue = this.mutateValue(gene.value, gene.trait)

      return {
        ...gene,
        value: mutatedValue
      }
    })

    return {
      ...dna,
      genes: mutatedGenes,
      fitness: 0, // Reset fitness for re-evaluation
      metadata: {
        ...dna.metadata,
        mutationRate,
        createdAt: new Date(),
        testedAt: undefined
      }
    }
  }

  /**
   * Mutate a gene value intelligently
   */
  private mutateValue(value: any, trait: string): any {
    if (typeof value === 'number') {
      // Numeric mutation: ±20%
      const change = value * (Math.random() * 0.4 - 0.2)
      return value + change
    } else if (typeof value === 'string') {
      // String mutation: slight variations
      const variations: Record<string, string[]> = {
        'urgent': ['important', 'critical', 'essential', 'time-sensitive'],
        'premium': ['professional', 'enterprise', 'advanced', 'elite'],
        'affordable': ['budget-friendly', 'cost-effective', 'economical', 'value'],
      }

      const lowerValue = value.toLowerCase()
      for (const [key, alternatives] of Object.entries(variations)) {
        if (lowerValue.includes(key)) {
          return alternatives[Math.floor(Math.random() * alternatives.length)]
        }
      }

      return value
    } else if (typeof value === 'boolean') {
      // Boolean mutation: flip
      return !value
    } else if (Array.isArray(value)) {
      // Array mutation: add, remove, or shuffle
      const mutation = Math.random()
      if (mutation < 0.3 && value.length > 1) {
        // Remove random element
        const newArray = [...value]
        newArray.splice(Math.floor(Math.random() * value.length), 1)
        return newArray
      } else if (mutation < 0.6) {
        // Shuffle
        return [...value].sort(() => Math.random() - 0.5)
      }
      return value
    }

    return value
  }

  /**
   * Generate insights from population
   */
  private generateInsights(population: StrategyDNA[], generation: number): string[] {
    const insights: string[] = []

    // Analyze gene importance
    const geneImportance: Map<string, { totalWeight: number, avgFitness: number, count: number }> = new Map()

    population.forEach(dna => {
      dna.genes.forEach(gene => {
        const existing = geneImportance.get(gene.trait) || { totalWeight: 0, avgFitness: 0, count: 0 }
        geneImportance.set(gene.trait, {
          totalWeight: existing.totalWeight + gene.weight,
          avgFitness: existing.avgFitness + dna.fitness,
          count: existing.count + 1
        })
      })
    })

    // Find most impactful genes
    const sortedGenes = Array.from(geneImportance.entries())
      .map(([trait, data]) => ({
        trait,
        avgFitness: data.avgFitness / data.count
      }))
      .sort((a, b) => b.avgFitness - a.avgFitness)

    if (sortedGenes.length > 0) {
      insights.push(`Most impactful trait: "${sortedGenes[0].trait}" (avg fitness: ${sortedGenes[0].avgFitness.toFixed(2)})`)
    }

    // Diversity check
    const uniqueGenes = new Set(population.flatMap(dna => dna.genes.map(g => JSON.stringify(g.value))))
    const diversity = uniqueGenes.size / (population.length * population[0].genes.length)

    if (diversity < 0.3) {
      insights.push('Population diversity is low - consider increasing mutation rate')
    }

    // Fitness trends
    const topFitness = population[0].fitness
    const avgFitness = population.reduce((sum, dna) => sum + dna.fitness, 0) / population.length

    if (topFitness - avgFitness > 0.3) {
      insights.push('Large fitness gap detected - one strategy significantly outperforms others')
    }

    return insights
  }

  /**
   * Count successful mutations and crossovers
   */
  private countSuccesses(
    previousGen: StrategyDNA[],
    nextGen: StrategyDNA[]
  ): { mutations: number, crossovers: number } {
    let mutations = 0
    let crossovers = 0

    const avgPreviousFitness = previousGen.reduce((sum, dna) => sum + dna.fitness, 0) / previousGen.length

    nextGen.forEach(dna => {
      if (dna.fitness > avgPreviousFitness) {
        if (dna.metadata.parent1Id && dna.metadata.parent2Id) {
          crossovers++
        } else if (dna.id.includes('_mut')) {
          mutations++
        }
      }
    })

    return { mutations, crossovers }
  }

  /**
   * Preserve winning strategy in agent memory
   */
  private async preserveWinningStrategy(
    winningDNA: StrategyDNA,
    context: ExecutionContext
  ): Promise<void> {
    const agentMemory = memoryManager.getAgentMemory(context.agentId, context.projectId)

    await agentMemory.store(
      MemoryType.PROCEDURAL,
      {
        type: 'evolved_strategy',
        dna: winningDNA,
        fitness: winningDNA.fitness,
        generation: winningDNA.generation
      },
      MemoryPriority.CRITICAL, // Never forget winning strategies
      {
        source: 'darwin_engine',
        confidence: winningDNA.fitness
      }
    )

    console.log('[DarwinEngine] Preserved winning strategy in agent memory')
  }

  /**
   * Get active evolutions
   */
  getActiveEvolutions(): string[] {
    return Array.from(this.activeEvolutions)
  }

  /**
   * Get evolution history
   */
  getHistory(evolutionId: string): GenerationResult[] | undefined {
    return this.evolutionHistory.get(evolutionId)
  }

  /**
   * Get best strategies across all evolutions
   */
  getBestStrategies(limit: number = 10): StrategyDNA[] {
    const allStrategies: StrategyDNA[] = []

    this.evolutionHistory.forEach(history => {
      history.forEach(gen => {
        allStrategies.push(gen.bestStrategy)
      })
    })

    return allStrategies
      .sort((a, b) => b.fitness - a.fitness)
      .slice(0, limit)
  }
}

/**
 * Singleton instance
 */
export const darwinEngine = new DarwinEngine()
