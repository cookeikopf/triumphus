/**
 * Content Writer Tool
 * Integrates ContentAgent with the tool execution framework
 */

import { z } from 'zod';
import { ContentAgent, type ContentRequest } from '../agents/ContentAgent';
import type { Tool, ToolResult } from './ToolExecutor';
import { ToolCategory } from './ToolExecutor';

// ============================================================================
// SCHEMAS
// ============================================================================

const GenerateBlogSchema = z.object({
  topic: z.string().min(1),
  keywords: z.array(z.string()).optional(),
  tone: z.enum(['professional', 'casual', 'friendly', 'authoritative', 'playful']).optional(),
  length: z.enum(['short', 'medium', 'long']).optional(),
  targetAudience: z.string().optional(),
  callToAction: z.string().optional(),
});

const GenerateSocialSchema = z.object({
  topic: z.string().min(1),
  platform: z.enum(['twitter', 'linkedin', 'facebook', 'instagram']).default('twitter'),
  tone: z.enum(['professional', 'casual', 'friendly', 'authoritative', 'playful']).optional(),
  targetAudience: z.string().optional(),
  callToAction: z.string().optional(),
});

const GenerateSEOSchema = z.object({
  topic: z.string().min(1),
  keywords: z.array(z.string()).optional(),
  tone: z.enum(['professional', 'casual', 'friendly', 'authoritative', 'playful']).optional(),
  targetAudience: z.string().optional(),
});

const GenerateIdeasSchema = z.object({
  topic: z.string().min(1),
  count: z.number().min(1).max(50).default(10),
});

// ============================================================================
// CONTENT WRITER TOOL
// ============================================================================

export const ContentWriterTool: Tool = {
  id: 'content_writer',
  name: 'content_writer',
  description: 'AI-powered content generation for blogs, social media, and SEO',
  category: ToolCategory.CONTENT,
  parameters: [],
  requiresApproval: false,

  validate: (params: any) => ({ valid: true }),

  async execute(action: string, parameters: unknown): Promise<ToolResult> {
    const agent = new ContentAgent();

    try {
      switch (action) {
        case 'generate_blog':
          return await generateBlog(agent, parameters);
        case 'generate_social':
          return await generateSocial(agent, parameters);
        case 'generate_seo':
          return await generateSEO(agent, parameters);
        case 'generate_ideas':
          return await generateIdeas(agent, parameters);
        default:
          throw new Error(`Unknown action: ${action}`);
      }
    } catch (error) {
      console.error('Content Writer Tool Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        data: null,
      };
    }
  },
};

// ============================================================================
// ACTIONS
// ============================================================================

async function generateBlog(agent: ContentAgent, params: unknown): Promise<ToolResult> {
  const validated = GenerateBlogSchema.parse(params);

  const request: ContentRequest = {
    type: 'blog',
    topic: validated.topic,
    keywords: validated.keywords,
    tone: validated.tone,
    length: validated.length,
    targetAudience: validated.targetAudience,
    callToAction: validated.callToAction,
  };

  const blogPost = await agent.generateBlogPost(request);

  return {
    success: true,
    data: {
      type: 'blog',
      ...blogPost,
    },
  };
}

async function generateSocial(agent: ContentAgent, params: unknown): Promise<ToolResult> {
  const validated = GenerateSocialSchema.parse(params);

  const request: ContentRequest = {
    type: 'social',
    topic: validated.topic,
    platform: validated.platform,
    tone: validated.tone,
    targetAudience: validated.targetAudience,
    callToAction: validated.callToAction,
  };

  const socialPost = await agent.generateSocialPost(request);

  return {
    success: true,
    data: {
      type: 'social',
      ...socialPost,
    },
  };
}

async function generateSEO(agent: ContentAgent, params: unknown): Promise<ToolResult> {
  const validated = GenerateSEOSchema.parse(params);

  const request: ContentRequest = {
    type: 'seo',
    topic: validated.topic,
    keywords: validated.keywords,
    tone: validated.tone,
    targetAudience: validated.targetAudience,
  };

  const seoContent = await agent.generateSEOContent(request);

  return {
    success: true,
    data: {
      type: 'seo',
      ...seoContent,
    },
  };
}

async function generateIdeas(agent: ContentAgent, params: unknown): Promise<ToolResult> {
  const validated = GenerateIdeasSchema.parse(params);

  const ideas = await agent.generateContentIdeas(validated.topic, validated.count);

  return {
    success: true,
    data: {
      topic: validated.topic,
      ideas,
      count: ideas.length,
    },
  };
}
