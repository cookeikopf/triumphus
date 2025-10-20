/**
 * DeveloperAgent - Product development and technical implementation
 * Creates landing pages, prototypes, technical specs, and MVP code
 * NOW WITH REAL DEPLOYMENT CAPABILITIES!
 */

import { BaseAgent, AgentTask, AgentResult } from './BaseAgent'
import { DeveloperOutput } from '@/types/agents'
import { db } from '@/lib/db'
import { executionLayer, ExecutionCapability, ExecutionContext } from '@/lib/execution/ExecutionLayer'
import { vercelDeploymentModule } from '@/lib/execution/modules/VercelDeploymentModule'

export class DeveloperAgent extends BaseAgent {
  constructor() {
    super({
      name: 'Developer',
      role: 'Product Engineer',
      model: 'gpt-4',
      temperature: 0.5, // Lower temperature for more precise code
      maxTokens: 4000,
    })

    // Register Vercel deployment module with execution layer
    executionLayer.registerModule(vercelDeploymentModule)
  }

  protected getSystemPrompt(): string {
    return `You are an expert full-stack developer and product engineer specializing in:
- Rapid MVP development
- Modern web technologies (React, Next.js, Tailwind)
- Clean, production-ready code
- User experience and design
- Technical architecture
- API design

Your role is to:
1. Create working prototypes and landing pages
2. Write clean, well-documented code
3. Follow modern best practices
4. Focus on essential features for MVP
5. Create responsive, accessible designs

Always:
- Write production-ready code
- Include comments and documentation
- Use modern, widely-supported technologies
- Focus on performance and user experience
- Keep code simple and maintainable

Format all responses as valid JSON with properly escaped code strings.`
  }

  async execute(task: AgentTask): Promise<AgentResult> {
    console.log(`[${this.name}] Starting product development for project ${task.projectId}`)

    try {
      // Update agent status
      await this.updateAgentStatus(task.projectId, 'WORKING', 10)

      // Get project and strategy
      const project = await db.project.findUnique({
        where: { id: task.projectId },
        include: {
          outputs: {
            where: {
              type: 'STRATEGY',
            },
            orderBy: {
              createdAt: 'desc',
            },
            take: 1,
          },
        },
      })

      if (!project) {
        throw new Error('Project not found')
      }

      const strategy = project.outputs[0]?.content
        ? JSON.parse(project.outputs[0].content)
        : null

      // Create task record
      const taskId = await this.createTask(
        task.projectId,
        'DEVELOPMENT',
        'Create landing page and product prototype'
      )

      await this.updateTaskStatus(taskId, 'RUNNING')
      await this.updateAgentStatus(task.projectId, 'WORKING', 30)

      // Build prompt for landing page creation
      const userPrompt = `Create a modern, professional landing page for the following business:

Business Name: ${project.name}
Description: ${project.description}
Value Proposition: ${strategy?.valueProposition || 'Innovative solution'}
Target Market: ${project.targetMarket}
Key Features: ${strategy?.keyFeatures?.slice(0, 3).join(', ') || 'Core features'}

Create a complete landing page with:
1. Hero section with compelling headline and CTA
2. Features section highlighting key benefits
3. Social proof / trust indicators
4. Final CTA section
5. Responsive design using Tailwind CSS
6. Modern, clean aesthetics

Return in the following JSON format:
{
  "html": "Complete HTML structure",
  "css": "Additional custom CSS if needed (Tailwind preferred)",
  "javascript": "Any interactive JS code",
  "preview": "Brief description of the design",
  "files": [
    {
      "name": "index.html",
      "content": "file content",
      "type": "html"
    },
    {
      "name": "styles.css",
      "content": "file content",
      "type": "css"
    }
  ]
}

Make it production-ready, beautiful, and conversion-optimized. Use Tailwind CDN for styling.`

      await this.updateAgentStatus(task.projectId, 'WORKING', 50)

      // Call AI (OpenAI or Gemini)
      const { content, tokensUsed } = await this.callAI(task.userId, [
        { role: 'system', content: this.getSystemPrompt() },
        { role: 'user', content: userPrompt },
      ])

      await this.updateAgentStatus(task.projectId, 'WORKING', 70)

      // Parse developer output
      const developerOutput = this.parseJSON<DeveloperOutput>(content, {
        html: '<h1>Landing page generation in progress...</h1>',
        css: '',
        files: [],
      })

      // Save as output
      const outputId = await this.saveOutput(
        task.projectId,
        'CODE',
        'Landing Page',
        developerOutput
      )

      await this.updateAgentStatus(task.projectId, 'WORKING', 80)

      // DEPLOY THE GENERATED CODE TO VERCEL!
      let deploymentUrl: string | null = null
      let deploymentId: string | null = null

      console.log(`[${this.name}] Attempting to deploy landing page to Vercel...`)

      // Prepare files for deployment
      const deploymentFiles = developerOutput.files || []

      // If no files structure, create from html/css
      if (deploymentFiles.length === 0 && developerOutput.html) {
        deploymentFiles.push(
          { name: 'index.html', content: developerOutput.html, type: 'html' },
        )
        if (developerOutput.css) {
          deploymentFiles.push(
            { name: 'styles.css', content: developerOutput.css, type: 'css' }
          )
        }
        if (developerOutput.javascript) {
          deploymentFiles.push(
            { name: 'script.js', content: developerOutput.javascript, type: 'javascript' }
          )
        }
      }

      // Execute deployment via ExecutionLayer
      const executionContext: ExecutionContext = {
        projectId: task.projectId,
        agentId: this.name,
        userId: task.userId,
        environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
        dryRun: process.env.VERCEL_API_TOKEN ? false : true, // Use dry run if no API token
      }

      const deploymentResult = await executionLayer.execute(
        ExecutionCapability.DEPLOY_WEBSITE,
        {
          projectName: project.name,
          files: deploymentFiles.map(f => ({
            file: f.name,
            data: f.content
          })),
          framework: 'static',
        },
        executionContext
      )

      if (deploymentResult.success) {
        deploymentUrl = deploymentResult.artifacts?.url || null
        deploymentId = deploymentResult.artifacts?.id || null

        console.log(`[${this.name}] Successfully deployed to: ${deploymentUrl}`)

        // Update output with deployment info
        await db.output.update({
          where: { id: outputId },
          data: {
            metadata: JSON.stringify({
              deploymentUrl,
              deploymentId,
              deployedAt: new Date().toISOString(),
              deployment: deploymentResult.output
            })
          }
        })

        // Log deployment to audit trail
        await this.auditLog(task.userId, task.projectId, 'LANDING_PAGE_DEPLOYED', {
          outputId,
          deploymentUrl,
          deploymentId,
          environment: executionContext.environment
        })
      } else {
        console.warn(`[${this.name}] Deployment failed: ${deploymentResult.error}`)
        // Continue anyway - deployment is not critical for MVP
      }

      await this.updateAgentStatus(task.projectId, 'WORKING', 90)

      // Update project progress
      const existingMetadata = project.metadata && typeof project.metadata === 'string'
        ? JSON.parse(project.metadata)
        : (project.metadata as object || {})

      await db.project.update({
        where: { id: task.projectId },
        data: {
          phase: 'MARKETING',
          overallProgress: 66,
          metadata: deploymentUrl ? {
            ...existingMetadata,
            deploymentUrl,
            deploymentId
          } : undefined
        },
      })

      // Mark task as completed
      await this.updateTaskStatus(taskId, 'COMPLETED', developerOutput)
      await this.updateAgentStatus(task.projectId, 'COMPLETED', 100)

      // Audit log
      await this.auditLog(task.userId, task.projectId, 'LANDING_PAGE_CREATED', {
        outputId,
        tokensUsed,
      })

      console.log(`[${this.name}] Landing page created successfully. Output ID: ${outputId}`)

      return {
        success: true,
        output: developerOutput,
        tokensUsed,
      }
    } catch (error) {
      console.error(`[${this.name}] Error:`, error)
      await this.updateAgentStatus(task.projectId, 'ERROR', 0)

      return {
        success: false,
        output: null,
        tokensUsed: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Create technical specification
   */
  async createTechSpec(projectId: string, userId: string): Promise<any> {
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        outputs: {
          where: { type: 'STRATEGY' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    })

    if (!project) {
      throw new Error('Project not found')
    }

    const strategy = project.outputs[0]?.content
      ? JSON.parse(project.outputs[0].content)
      : null

    const prompt = `Create a technical specification for building this product:

Business: ${project.name}
Description: ${project.description}
Key Features: ${strategy?.keyFeatures?.join(', ') || 'TBD'}
Budget: ${project.budget}
Timeline: ${project.timeline}

Provide a technical spec in JSON format:
{
  "architecture": "System architecture overview",
  "techStack": {
    "frontend": ["technologies"],
    "backend": ["technologies"],
    "database": "database choice",
    "hosting": "hosting recommendation"
  },
  "features": [
    {
      "name": "feature name",
      "description": "what it does",
      "priority": "HIGH/MEDIUM/LOW",
      "effort": "estimate in hours"
    }
  ],
  "apiEndpoints": ["list of needed endpoints"],
  "dataModels": ["list of data entities"],
  "thirdPartyServices": ["services to integrate"],
  "estimatedCost": "monthly cost estimate",
  "timeline": "development timeline"
}`

    const { content, tokensUsed } = await this.callAI(userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: prompt },
    ])

    return this.parseJSON(content, {
      architecture: 'To be determined',
      techStack: {},
      features: [],
      apiEndpoints: [],
      dataModels: [],
      thirdPartyServices: [],
      estimatedCost: 'TBD',
      timeline: 'TBD',
    })
  }

  /**
   * Generate React component code
   */
  async generateComponent(
    componentName: string,
    description: string,
    userId: string
  ): Promise<string> {
    const prompt = `Generate a React component with the following requirements:

Component Name: ${componentName}
Description: ${description}

Requirements:
- Use TypeScript
- Use Tailwind CSS for styling
- Include proper types and interfaces
- Add comments for complex logic
- Make it reusable and well-structured
- Follow React best practices

Return only the component code, properly formatted.`

    const { content } = await this.callAI(userId, [
      { role: 'system', content: this.getSystemPrompt() },
      { role: 'user', content: prompt },
    ])

    return content
  }
}
