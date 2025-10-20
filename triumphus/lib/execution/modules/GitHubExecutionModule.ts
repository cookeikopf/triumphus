/**
 * GitHubExecutionModule - GitHub integration for code repositories
 * Allows Developer agent to create repos, push code, manage issues
 */

import { ExecutionModule, ExecutionCapability, ExecutionResult, ExecutionContext } from '../ExecutionLayer'
import { z } from 'zod'

/**
 * GitHub configuration
 */
const GITHUB_API_BASE = 'https://api.github.com'

/**
 * Repository creation parameters
 */
const CreateRepoSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  private: z.boolean().default(false),
  autoInit: z.boolean().default(true),
  gitignoreTemplate: z.string().optional(),
  license: z.string().optional(),
})

/**
 * Push code parameters
 */
const PushCodeSchema = z.object({
  owner: z.string(),
  repo: z.string(),
  branch: z.string().default('main'),
  files: z.array(z.object({
    path: z.string(),
    content: z.string(),
  })),
  message: z.string(),
})

/**
 * GitHub Execution Module
 */
export class GitHubExecutionModule extends ExecutionModule {
  private token: string | null
  private username: string | null

  constructor() {
    super()
    this.token = process.env.GITHUB_TOKEN || null
    this.username = process.env.GITHUB_USERNAME || null
  }

  getName(): string {
    return 'GitHubExecution'
  }

  getCapabilities(): ExecutionCapability[] {
    return [
      ExecutionCapability.CREATE_REPOSITORY,
      ExecutionCapability.PUSH_CODE,
    ]
  }

  async execute(
    capability: ExecutionCapability,
    params: any,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    switch (capability) {
      case ExecutionCapability.CREATE_REPOSITORY:
        return this.createRepository(params, context)
      case ExecutionCapability.PUSH_CODE:
        return this.pushCode(params, context)
      default:
        return {
          success: false,
          capability,
          error: `Capability ${capability} not implemented`
        }
    }
  }

  /**
   * Create a GitHub repository
   */
  private async createRepository(
    params: any,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    console.log(`[GitHubExecution] Creating repository for project ${context.projectId}`)

    // Validate parameters
    const validation = CreateRepoSchema.safeParse(params)
    if (!validation.success) {
      return {
        success: false,
        capability: ExecutionCapability.CREATE_REPOSITORY,
        error: `Invalid parameters: ${validation.error.message}`
      }
    }

    const repoParams = validation.data

    // Check if GitHub is configured
    if (!this.token || !this.username) {
      console.warn('[GitHubExecution] GitHub not configured, using mock creation')
      return this.mockCreateRepository(repoParams, context)
    }

    if (context.dryRun) {
      return this.mockCreateRepository(repoParams, context)
    }

    try {
      const response = await fetch(`${GITHUB_API_BASE}/user/repos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Accept': 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: repoParams.name,
          description: repoParams.description,
          private: repoParams.private,
          auto_init: repoParams.autoInit,
          gitignore_template: repoParams.gitignoreTemplate,
          license_template: repoParams.license,
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`GitHub API error: ${error.message || response.statusText}`)
      }

      const repo = await response.json()

      console.log(`[GitHubExecution] Repository created: ${repo.html_url}`)

      return {
        success: true,
        capability: ExecutionCapability.CREATE_REPOSITORY,
        output: {
          repoUrl: repo.html_url,
          cloneUrl: repo.clone_url,
          sshUrl: repo.ssh_url,
          name: repo.name,
          owner: repo.owner.login,
        },
        artifacts: {
          url: repo.html_url,
          id: repo.id.toString(),
        },
        metrics: {
          duration: 2000,
          cost: 0,
        },
        feedback: {
          performance: 100,
          suggestions: [
            'Repository created successfully',
            repoParams.private ? 'Private repository - remember to add collaborators' : 'Public repository - visible to everyone'
          ]
        }
      }
    } catch (error) {
      console.error('[GitHubExecution] Failed to create repository:', error)
      return {
        success: false,
        capability: ExecutionCapability.CREATE_REPOSITORY,
        error: error instanceof Error ? error.message : 'Repository creation failed'
      }
    }
  }

  /**
   * Push code to repository
   */
  private async pushCode(
    params: any,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    console.log(`[GitHubExecution] Pushing code for project ${context.projectId}`)

    // Validate parameters
    const validation = PushCodeSchema.safeParse(params)
    if (!validation.success) {
      return {
        success: false,
        capability: ExecutionCapability.PUSH_CODE,
        error: `Invalid parameters: ${validation.error.message}`
      }
    }

    const pushParams = validation.data

    // Check if GitHub is configured
    if (!this.token) {
      console.warn('[GitHubExecution] GitHub not configured, using mock push')
      return this.mockPushCode(pushParams, context)
    }

    if (context.dryRun) {
      return this.mockPushCode(pushParams, context)
    }

    try {
      // Create/update files using GitHub Contents API
      const results = []

      for (const file of pushParams.files) {
        const response = await fetch(
          `${GITHUB_API_BASE}/repos/${pushParams.owner}/${pushParams.repo}/contents/${file.path}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${this.token}`,
              'Accept': 'application/vnd.github+json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: pushParams.message,
              content: Buffer.from(file.content).toString('base64'),
              branch: pushParams.branch,
            })
          }
        )

        if (!response.ok) {
          const error = await response.json()
          throw new Error(`Failed to push ${file.path}: ${error.message || response.statusText}`)
        }

        const result = await response.json()
        results.push({
          path: file.path,
          sha: result.content.sha,
          url: result.content.html_url
        })
      }

      console.log(`[GitHubExecution] Pushed ${results.length} files to ${pushParams.owner}/${pushParams.repo}`)

      return {
        success: true,
        capability: ExecutionCapability.PUSH_CODE,
        output: {
          filesCommitted: results.length,
          branch: pushParams.branch,
          files: results,
          repoUrl: `https://github.com/${pushParams.owner}/${pushParams.repo}`
        },
        metrics: {
          duration: results.length * 1000,
          cost: 0,
          resourcesUsed: {
            files: results.length
          }
        },
        feedback: {
          performance: 100,
          suggestions: [
            `Successfully pushed ${results.length} file(s)`,
            `View at: https://github.com/${pushParams.owner}/${pushParams.repo}`
          ]
        }
      }
    } catch (error) {
      console.error('[GitHubExecution] Failed to push code:', error)
      return {
        success: false,
        capability: ExecutionCapability.PUSH_CODE,
        error: error instanceof Error ? error.message : 'Code push failed'
      }
    }
  }

  /**
   * Mock repository creation
   */
  private mockCreateRepository(params: any, context: ExecutionContext): ExecutionResult {
    console.log('[GitHubExecution] MOCK REPOSITORY CREATION')
    console.log('[GitHubExecution] Name:', params.name)
    console.log('[GitHubExecution] Private:', params.private)

    const mockUrl = `https://github.com/mock-user/${params.name}`

    return {
      success: true,
      capability: ExecutionCapability.CREATE_REPOSITORY,
      output: {
        repoUrl: mockUrl,
        cloneUrl: `${mockUrl}.git`,
        sshUrl: `git@github.com:mock-user/${params.name}.git`,
        name: params.name,
        owner: 'mock-user',
        mock: true
      },
      artifacts: {
        url: mockUrl,
        id: `mock_repo_${Date.now()}`
      },
      metrics: {
        duration: 2000,
        cost: 0
      },
      feedback: {
        performance: 100,
        suggestions: [
          'This is a mock creation - configure GITHUB_TOKEN for real repositories'
        ],
        warnings: ['Running in development mode']
      }
    }
  }

  /**
   * Mock code push
   */
  private mockPushCode(params: any, context: ExecutionContext): ExecutionResult {
    console.log('[GitHubExecution] MOCK CODE PUSH')
    console.log('[GitHubExecution] Repository:', `${params.owner}/${params.repo}`)
    console.log('[GitHubExecution] Files:', params.files.length)

    return {
      success: true,
      capability: ExecutionCapability.PUSH_CODE,
      output: {
        filesCommitted: params.files.length,
        branch: params.branch,
        files: params.files.map((f: any) => ({
          path: f.path,
          sha: `mock_sha_${Date.now()}`,
          url: `https://github.com/${params.owner}/${params.repo}/blob/${params.branch}/${f.path}`
        })),
        repoUrl: `https://github.com/${params.owner}/${params.repo}`,
        mock: true
      },
      metrics: {
        duration: params.files.length * 500,
        cost: 0,
        resourcesUsed: {
          files: params.files.length
        }
      },
      feedback: {
        performance: 100,
        suggestions: [
          'This is a mock push - configure GITHUB_TOKEN for real code commits'
        ],
        warnings: ['Running in development mode']
      }
    }
  }

  async healthCheck(): Promise<{ healthy: boolean; details?: string }> {
    if (!this.token) {
      return {
        healthy: true,
        details: 'Running in mock mode - GITHUB_TOKEN not configured'
      }
    }

    try {
      const response = await fetch(`${GITHUB_API_BASE}/user`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Accept': 'application/vnd.github+json',
        }
      })

      if (!response.ok) {
        throw new Error(`GitHub API returned ${response.status}`)
      }

      const user = await response.json()

      return {
        healthy: true,
        details: `Connected as ${user.login}`
      }
    } catch (error) {
      return {
        healthy: false,
        details: `Cannot reach GitHub API: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }
  }
}

/**
 * Singleton instance
 */
export const gitHubExecutionModule = new GitHubExecutionModule()
