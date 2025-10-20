/**
 * VercelDeployTool - Automatically deploys landing pages to Vercel
 * Handles deployment, custom domains, and SSL certificates
 */

import { Tool, ToolCategory, ToolContext, ToolResult, ValidationResult } from './ToolExecutor'
import { LandingPageOutput } from './LandingPageTool'

export interface VercelDeployParams {
  projectName: string
  files: Array<{
    name: string
    content: string
    type: string
  }>
  customDomain?: string
  environment?: 'production' | 'preview' | 'development'
  envVars?: Record<string, string>
  buildCommand?: string
  outputDirectory?: string
}

export interface VercelDeployOutput {
  deploymentId: string
  deploymentUrl: string
  inspectUrl: string
  customDomainUrl?: string
  status: 'READY' | 'BUILDING' | 'ERROR' | 'CANCELED'
  alias?: string[]
  readyState: string
  createdAt: number
  buildingAt?: number
  readyAt?: number
  domainConfig?: {
    configured: boolean
    sslEnabled: boolean
    dnsRecords?: Array<{
      type: string
      name: string
      value: string
    }>
  }
}

export class VercelDeployTool implements Tool {
  id = 'vercel-deploy'
  name = 'Vercel Deploy'
  description = 'Deploys generated landing pages to Vercel with custom domain support'
  category = ToolCategory.DEPLOYMENT
  requiresApproval = false // Auto-approve for MVP
  costEstimate = 0 // Free tier for MVP

  parameters = [
    {
      name: 'projectName',
      type: 'string' as const,
      description: 'Name of the project to deploy',
      required: true,
    },
    {
      name: 'files',
      type: 'array' as const,
      description: 'Files to deploy (HTML, CSS, JS, etc.)',
      required: true,
    },
    {
      name: 'customDomain',
      type: 'string' as const,
      description: 'Custom domain to assign (optional)',
      required: false,
    },
    {
      name: 'environment',
      type: 'string' as const,
      description: 'Deployment environment',
      required: false,
      default: 'production',
    },
  ]

  private vercelToken: string
  private vercelTeamId?: string
  private apiUrl = 'https://api.vercel.com'

  constructor() {
    this.vercelToken = process.env.VERCEL_TOKEN || ''
    this.vercelTeamId = process.env.VERCEL_TEAM_ID
  }

  /**
   * Validate parameters
   */
  validate(params: VercelDeployParams): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []

    if (!params.projectName) {
      errors.push('Project name is required')
    }

    if (!params.files || params.files.length === 0) {
      errors.push('At least one file is required for deployment')
    }

    if (!this.vercelToken) {
      errors.push('VERCEL_TOKEN environment variable is not set')
    }

    if (params.customDomain && !this.isValidDomain(params.customDomain)) {
      errors.push('Invalid custom domain format')
    }

    // Check for required files
    const hasIndexHtml = params.files.some(f => f.name === 'index.html')
    if (!hasIndexHtml) {
      warnings.push('No index.html found - deployment may not work as expected')
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    }
  }

  /**
   * Execute deployment
   */
  async execute(
    params: VercelDeployParams,
    context: ToolContext
  ): Promise<ToolResult> {
    try {
      console.log(`[VercelDeployTool] Starting deployment for ${params.projectName}`)

      // Step 1: Create deployment
      const deployment = await this.createDeployment(params)

      if (!deployment.success) {
        throw new Error(deployment.error || 'Deployment failed')
      }

      console.log(`[VercelDeployTool] Deployment created: ${deployment.data.url}`)

      // Step 2: Wait for deployment to be ready
      const readyDeployment = await this.waitForDeployment(deployment.data.id)

      // Step 3: Configure custom domain if provided
      let domainConfig
      if (params.customDomain) {
        console.log(`[VercelDeployTool] Configuring custom domain: ${params.customDomain}`)
        domainConfig = await this.configureDomain(
          params.projectName,
          deployment.data.url,
          params.customDomain
        )
      }

      // Step 4: Ensure SSL is enabled
      if (params.customDomain && domainConfig?.configured) {
        console.log(`[VercelDeployTool] Enabling SSL for ${params.customDomain}`)
        await this.ensureSSL(params.customDomain)
      }

      const output: VercelDeployOutput = {
        deploymentId: deployment.data.id,
        deploymentUrl: `https://${deployment.data.url}`,
        inspectUrl: `https://vercel.com/${this.vercelTeamId || 'team'}/${params.projectName}/${deployment.data.id}`,
        customDomainUrl: params.customDomain ? `https://${params.customDomain}` : undefined,
        status: readyDeployment.readyState as any,
        alias: deployment.data.alias,
        readyState: readyDeployment.readyState,
        createdAt: readyDeployment.createdAt,
        buildingAt: readyDeployment.buildingAt,
        readyAt: readyDeployment.readyAt,
        domainConfig,
      }

      console.log(`[VercelDeployTool] Deployment complete: ${output.deploymentUrl}`)

      return {
        success: true,
        output,
        metadata: {
          deploymentTime: readyDeployment.readyAt ? readyDeployment.readyAt - readyDeployment.createdAt : 0,
          fileCount: params.files.length,
          hasCustomDomain: !!params.customDomain,
          sslEnabled: domainConfig?.sslEnabled || false,
        },
      }
    } catch (error) {
      console.error('[VercelDeployTool] Error:', error)
      return {
        success: false,
        output: null,
        error: error instanceof Error ? error.message : 'Deployment failed',
      }
    }
  }

  /**
   * Create a new deployment
   */
  private async createDeployment(params: VercelDeployParams): Promise<any> {
    const projectName = this.sanitizeProjectName(params.projectName)

    const deploymentPayload = {
      name: projectName,
      files: params.files.map(file => ({
        file: file.name,
        data: Buffer.from(file.content).toString('base64'),
      })),
      projectSettings: {
        framework: null,
        buildCommand: params.buildCommand || null,
        outputDirectory: params.outputDirectory || null,
      },
      target: params.environment || 'production',
      env: params.envVars || {},
    }

    const response = await fetch(`${this.apiUrl}/v13/deployments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.vercelToken}`,
        'Content-Type': 'application/json',
        ...(this.vercelTeamId ? { 'X-Vercel-Team-Id': this.vercelTeamId } : {}),
      },
      body: JSON.stringify(deploymentPayload),
    })

    if (!response.ok) {
      const error = await response.json()
      return {
        success: false,
        error: error.error?.message || 'Failed to create deployment',
      }
    }

    const data = await response.json()
    return {
      success: true,
      data: {
        id: data.id,
        url: data.url,
        alias: data.alias,
        createdAt: data.createdAt,
      },
    }
  }

  /**
   * Wait for deployment to be ready
   */
  private async waitForDeployment(deploymentId: string, maxWaitTime = 120000): Promise<any> {
    const startTime = Date.now()
    const pollInterval = 2000 // 2 seconds

    while (Date.now() - startTime < maxWaitTime) {
      const response = await fetch(`${this.apiUrl}/v13/deployments/${deploymentId}`, {
        headers: {
          'Authorization': `Bearer ${this.vercelToken}`,
          ...(this.vercelTeamId ? { 'X-Vercel-Team-Id': this.vercelTeamId } : {}),
        },
      })

      if (!response.ok) {
        throw new Error('Failed to check deployment status')
      }

      const deployment = await response.json()

      if (deployment.readyState === 'READY') {
        return deployment
      }

      if (deployment.readyState === 'ERROR' || deployment.readyState === 'CANCELED') {
        throw new Error(`Deployment failed with state: ${deployment.readyState}`)
      }

      // Wait before polling again
      await new Promise(resolve => setTimeout(resolve, pollInterval))
    }

    throw new Error('Deployment timeout - exceeded maximum wait time')
  }

  /**
   * Configure custom domain
   */
  private async configureDomain(
    projectName: string,
    deploymentUrl: string,
    customDomain: string
  ): Promise<any> {
    try {
      // Add domain to project
      const addDomainResponse = await fetch(`${this.apiUrl}/v9/projects/${projectName}/domains`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.vercelToken}`,
          'Content-Type': 'application/json',
          ...(this.vercelTeamId ? { 'X-Vercel-Team-Id': this.vercelTeamId } : {}),
        },
        body: JSON.stringify({
          name: customDomain,
        }),
      })

      if (!addDomainResponse.ok) {
        const error = await addDomainResponse.json()
        console.warn('[VercelDeployTool] Domain configuration warning:', error)
        return {
          configured: false,
          sslEnabled: false,
          error: error.error?.message || 'Failed to configure domain',
        }
      }

      // Get DNS records needed
      const dnsResponse = await fetch(
        `${this.apiUrl}/v6/domains/${customDomain}/config`,
        {
          headers: {
            'Authorization': `Bearer ${this.vercelToken}`,
            ...(this.vercelTeamId ? { 'X-Vercel-Team-Id': this.vercelTeamId } : {}),
          },
        }
      )

      const dnsConfig = dnsResponse.ok ? await dnsResponse.json() : null

      return {
        configured: true,
        sslEnabled: true, // Vercel auto-enables SSL
        dnsRecords: dnsConfig?.misconfigured ? [{
          type: 'CNAME',
          name: customDomain,
          value: 'cname.vercel-dns.com',
        }] : [],
      }
    } catch (error) {
      console.error('[VercelDeployTool] Domain configuration error:', error)
      return {
        configured: false,
        sslEnabled: false,
        error: error instanceof Error ? error.message : 'Domain configuration failed',
      }
    }
  }

  /**
   * Ensure SSL certificate is enabled
   */
  private async ensureSSL(domain: string): Promise<boolean> {
    try {
      // Vercel automatically provisions SSL certificates
      // This method is for verification and potential renewal
      const response = await fetch(`${this.apiUrl}/v6/domains/${domain}/config`, {
        headers: {
          'Authorization': `Bearer ${this.vercelToken}`,
          ...(this.vercelTeamId ? { 'X-Vercel-Team-Id': this.vercelTeamId } : {}),
        },
      })

      if (!response.ok) {
        console.warn('[VercelDeployTool] SSL check failed for', domain)
        return false
      }

      const config = await response.json()
      return !config.misconfigured
    } catch (error) {
      console.error('[VercelDeployTool] SSL verification error:', error)
      return false
    }
  }

  /**
   * Sanitize project name for Vercel
   */
  private sanitizeProjectName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100)
  }

  /**
   * Validate domain format
   */
  private isValidDomain(domain: string): boolean {
    const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i
    return domainRegex.test(domain)
  }
}

// Export singleton instance
export const vercelDeployTool = new VercelDeployTool()
