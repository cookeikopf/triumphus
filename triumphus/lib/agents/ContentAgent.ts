/**
 * Content Agent
 * AI-powered content generation for blog posts, social media, SEO, and more
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// Lazy initialization to avoid build-time errors
let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    if (!process.env.GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY is not set. Please add it to your environment variables.');
    }
    genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
  }
  return genAI;
}

export interface ContentRequest {
  type: 'blog' | 'social' | 'seo' | 'email' | 'ad';
  topic: string;
  keywords?: string[];
  tone?: 'professional' | 'casual' | 'friendly' | 'authoritative' | 'playful';
  length?: 'short' | 'medium' | 'long';
  platform?: 'twitter' | 'linkedin' | 'facebook' | 'instagram';
  targetAudience?: string;
  callToAction?: string;
}

export interface BlogPost {
  title: string;
  subtitle?: string;
  content: string;
  metaDescription: string;
  keywords: string[];
  readingTime: number; // minutes
  outline: string[];
}

export interface SocialPost {
  platform: string;
  content: string;
  hashtags: string[];
  characterCount: number;
  imagePrompt?: string;
}

export interface SEOContent {
  title: string;
  metaDescription: string;
  keywords: string[];
  headings: { level: number; text: string }[];
  content: string;
  slug: string;
}

export class ContentAgent {
  private model;

  constructor() {
    this.model = getGenAI().getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  }

  /**
   * Generate a complete blog post
   */
  async generateBlogPost(request: ContentRequest): Promise<BlogPost> {
    const lengthGuide = {
      short: '500-800 words',
      medium: '1000-1500 words',
      long: '2000-3000 words',
    };

    const targetLength = lengthGuide[request.length || 'medium'];

    const prompt = `You are an expert content writer. Generate a comprehensive blog post about "${request.topic}".

Requirements:
- Length: ${targetLength}
- Tone: ${request.tone || 'professional'}
- Target audience: ${request.targetAudience || 'general audience'}
- Include these keywords naturally: ${request.keywords?.join(', ') || 'none specified'}
${request.callToAction ? `- End with this call to action: ${request.callToAction}` : ''}

Please provide:
1. An engaging, SEO-optimized title (60 characters max)
2. A compelling subtitle (optional)
3. The full blog post content in markdown format
4. A meta description (155 characters max)
5. Top 5 SEO keywords
6. Content outline (H2 headings)

Format your response as JSON:
{
  "title": "Blog Title Here",
  "subtitle": "Subtitle Here (optional)",
  "content": "Full markdown content here...",
  "metaDescription": "Meta description here",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "outline": ["Heading 1", "Heading 2", "Heading 3"]
}`;

    const result = await this.model.generateContent(prompt);
    const response = result.response.text();

    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse blog post response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Calculate reading time (average 200 words per minute)
    const wordCount = parsed.content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);

    return {
      ...parsed,
      readingTime,
    };
  }

  /**
   * Generate social media posts
   */
  async generateSocialPost(request: ContentRequest): Promise<SocialPost> {
    const platformLimits = {
      twitter: 280,
      linkedin: 3000,
      facebook: 63206,
      instagram: 2200,
    };

    const platform = request.platform || 'twitter';
    const charLimit = platformLimits[platform];

    const prompt = `You are a social media expert. Create an engaging ${platform} post about "${request.topic}".

Requirements:
- Platform: ${platform} (${charLimit} character limit)
- Tone: ${request.tone || 'friendly'}
- Target audience: ${request.targetAudience || 'general audience'}
${request.callToAction ? `- Include call to action: ${request.callToAction}` : ''}

The post should:
1. Hook the reader in the first line
2. Provide value or insight
3. Include 3-5 relevant hashtags
4. Be optimized for ${platform} best practices
5. ${request.callToAction ? 'End with the specified CTA' : 'Include an engaging call to action'}

Format your response as JSON:
{
  "content": "The post content here",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3"],
  "imagePrompt": "A suggestion for an image to accompany this post"
}`;

    const result = await this.model.generateContent(prompt);
    const response = result.response.text();

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse social post response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      platform,
      content: parsed.content,
      hashtags: parsed.hashtags || [],
      characterCount: parsed.content.length,
      imagePrompt: parsed.imagePrompt,
    };
  }

  /**
   * Generate SEO-optimized content
   */
  async generateSEOContent(request: ContentRequest): Promise<SEOContent> {
    const prompt = `You are an SEO expert. Create highly optimized content about "${request.topic}".

Requirements:
- Primary keywords: ${request.keywords?.join(', ') || 'derive from topic'}
- Target audience: ${request.targetAudience || 'general audience'}
- Tone: ${request.tone || 'professional'}

Create content that:
1. Targets featured snippets
2. Uses semantic keywords naturally
3. Has proper heading hierarchy (H1, H2, H3)
4. Includes internal linking opportunities
5. Optimizes for user intent

Provide:
1. SEO-optimized page title (60 chars)
2. Meta description (155 chars)
3. URL slug
4. Top 10 keywords (primary + semantic)
5. Heading structure (H1-H3)
6. Full content in markdown

Format as JSON:
{
  "title": "Page Title",
  "metaDescription": "Meta description",
  "slug": "url-slug",
  "keywords": ["keyword1", "keyword2", ...],
  "headings": [
    {"level": 1, "text": "Main Title"},
    {"level": 2, "text": "Section 1"},
    {"level": 3, "text": "Subsection 1.1"}
  ],
  "content": "Full markdown content..."
}`;

    const result = await this.model.generateContent(prompt);
    const response = result.response.text();

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse SEO content response');
    }

    return JSON.parse(jsonMatch[0]);
  }

  /**
   * Generate multiple content pieces at once
   */
  async generateContentBatch(requests: ContentRequest[]): Promise<any[]> {
    return Promise.all(
      requests.map(async (request) => {
        switch (request.type) {
          case 'blog':
            return this.generateBlogPost(request);
          case 'social':
            return this.generateSocialPost(request);
          case 'seo':
            return this.generateSEOContent(request);
          default:
            throw new Error(`Unknown content type: ${request.type}`);
        }
      })
    );
  }

  /**
   * Generate content ideas/topics
   */
  async generateContentIdeas(topic: string, count: number = 10): Promise<string[]> {
    const prompt = `Generate ${count} compelling content ideas related to "${topic}".

Each idea should be:
- Specific and actionable
- SEO-friendly
- Engaging for the target audience
- Diverse in angle and approach

Return as a JSON array of strings:
["Idea 1", "Idea 2", "Idea 3", ...]`;

    const result = await this.model.generateContent(prompt);
    const response = result.response.text();

    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Failed to parse content ideas response');
    }

    return JSON.parse(jsonMatch[0]);
  }
}
