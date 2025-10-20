/**
 * Tool Registry - Central registration of all available tools
 */

import { toolExecutor } from './ToolExecutor'
import { landingPageTool } from './LandingPageTool'
import { vercelDeployTool } from './VercelDeployTool'
import { emailCollectorTool } from './EmailCollectorTool'
import { codeExecutionTool } from './CodeExecutionTool'

// Register all tools
export function registerAllTools() {
  console.log('[ToolRegistry] Registering all tools...')

  // Development Tools
  toolExecutor.registerTool(landingPageTool)
  toolExecutor.registerTool(codeExecutionTool)

  // Deployment Tools
  toolExecutor.registerTool(vercelDeployTool)

  // Communication Tools
  toolExecutor.registerTool(emailCollectorTool)

  // Future tools to add:
  // toolExecutor.registerTool(stripePaymentTool)
  // toolExecutor.registerTool(emailCampaignTool)
  // toolExecutor.registerTool(contentWriterTool)
  // toolExecutor.registerTool(gitTool)
  // toolExecutor.registerTool(databaseTool)

  console.log('[ToolRegistry] All tools registered successfully')
}

// Export individual tools and executor
export { toolExecutor } from './ToolExecutor'
export { landingPageTool } from './LandingPageTool'
export { vercelDeployTool } from './VercelDeployTool'
export { emailCollectorTool } from './EmailCollectorTool'
export { codeExecutionTool } from './CodeExecutionTool'
export type {
  Tool,
  ToolCategory,
  ToolContext,
  ToolResult,
  ToolParameter,
  ValidationResult,
  ToolExecution,
} from './ToolExecutor'

// Initialize tools on import
registerAllTools()