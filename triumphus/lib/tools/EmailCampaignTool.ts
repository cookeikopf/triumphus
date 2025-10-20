/**
 * Email Campaign Tool
 * Handles email marketing campaigns, A/B testing, and drip automation
 */

import { z } from 'zod';
import { db as prisma } from '../db';
import type { Tool, ToolResult } from './ToolExecutor';
import { ToolCategory } from './ToolExecutor';

// ============================================================================
// SCHEMAS
// ============================================================================

const CreateCampaignSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1),
  subject: z.string().min(1),
  content: z.string().min(1),
  scheduledAt: z.string().datetime().optional(),
  listIds: z.array(z.string()).optional(),
  segmentRules: z.record(z.any()).optional(),
});

const SendCampaignSchema = z.object({
  campaignId: z.string().uuid(),
});

const CreateABTestSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1),
  variantA: z.object({
    subject: z.string(),
    content: z.string(),
  }),
  variantB: z.object({
    subject: z.string(),
    content: z.string(),
  }),
  testPercentage: z.number().min(10).max(50).default(20), // Test on 20% of audience
  winnerMetric: z.enum(['open_rate', 'click_rate', 'conversion_rate']).default('open_rate'),
  scheduledAt: z.string().datetime().optional(),
});

const CreateDripCampaignSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1),
  trigger: z.enum(['signup', 'purchase', 'abandoned_cart', 'custom']),
  emails: z.array(z.object({
    subject: z.string(),
    content: z.string(),
    delayDays: z.number().min(0),
  })).min(1),
});

const GetCampaignAnalyticsSchema = z.object({
  campaignId: z.string().uuid(),
});

// ============================================================================
// EMAIL CAMPAIGN TOOL
// ============================================================================

export const EmailCampaignTool: Tool = {
  id: 'email_campaign',
  name: 'email_campaign',
  description: 'Manages email marketing campaigns, A/B tests, and drip automation',
  category: ToolCategory.MARKETING,
  parameters: [],
  requiresApproval: false,

  validate: (params: any) => ({ valid: true }),

  async execute(action: string, parameters: unknown): Promise<ToolResult> {
    try {
      switch (action) {
        case 'create_campaign':
          return await createCampaign(parameters);
        case 'send_campaign':
          return await sendCampaign(parameters);
        case 'create_ab_test':
          return await createABTest(parameters);
        case 'create_drip_campaign':
          return await createDripCampaign(parameters);
        case 'get_analytics':
          return await getCampaignAnalytics(parameters);
        case 'list_campaigns':
          return await listCampaigns(parameters);
        default:
          throw new Error(`Unknown action: ${action}`);
      }
    } catch (error) {
      console.error('Email Campaign Tool Error:', error);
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

/**
 * Create an email campaign
 */
async function createCampaign(params: unknown): Promise<ToolResult> {
  const validated = CreateCampaignSchema.parse(params);
  const { projectId, name, subject, content, scheduledAt, listIds, segmentRules } = validated;

  // Get project to ensure it exists
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    throw new Error('Project not found');
  }

  // Count target recipients
  const recipientCount = await prisma.emailSubscriber.count({
    where: {
      projectId,
      status: 'confirmed',
      ...(listIds && listIds.length > 0 ? { listId: { in: listIds } } : {}),
    },
  });

  // Create campaign
  const campaign = await prisma.emailCampaign.create({
    data: {
      projectId,
      name,
      subject,
      content,
      status: scheduledAt ? 'scheduled' : 'draft',
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      listIds: listIds || [],
      segmentRules: segmentRules || {},
      recipientCount,
    },
  });

  return {
    success: true,
    data: {
      campaign: {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        recipientCount: campaign.recipientCount,
        scheduledAt: campaign.scheduledAt,
        createdAt: campaign.createdAt,
      },
    },
  };
}

/**
 * Send a campaign immediately
 */
async function sendCampaign(params: unknown): Promise<ToolResult> {
  const validated = SendCampaignSchema.parse(params);
  const { campaignId } = validated;

  // Get campaign
  const campaign = await prisma.emailCampaign.findUnique({
    where: { id: campaignId },
    include: {
      project: {
        include: {
          emailSubscribers: {
            where: {
              status: 'confirmed',
            },
          },
        },
      },
    },
  });

  if (!campaign) {
    throw new Error('Campaign not found');
  }

  if (campaign.status === 'sent') {
    throw new Error('Campaign already sent');
  }

  // Filter subscribers based on campaign criteria
  let recipients = campaign.project.emailSubscribers;

  if (campaign.listIds.length > 0) {
    recipients = recipients.filter(sub =>
      sub.listId && campaign.listIds.includes(sub.listId)
    );
  }

  // Update campaign status
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: {
      status: 'sending',
      sentCount: 0,
    },
  });

  // TODO: Actually send emails using email service (Resend, SendGrid, etc.)
  // For now, simulate sending
  const sentCount = recipients.length;

  // Update campaign after sending
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: {
      status: 'sent',
      sentAt: new Date(),
      sentCount,
    },
  });

  return {
    success: true,
    data: {
      campaignId,
      sentCount,
      status: 'sent',
    },
  };
}

/**
 * Create an A/B test campaign
 */
async function createABTest(params: unknown): Promise<ToolResult> {
  const validated = CreateABTestSchema.parse(params);
  const { projectId, name, variantA, variantB, testPercentage, winnerMetric, scheduledAt } = validated;

  // Create variant A campaign
  const campaignA = await prisma.emailCampaign.create({
    data: {
      projectId,
      name: `${name} - Variant A`,
      subject: variantA.subject,
      content: variantA.content,
      status: 'draft',
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      listIds: [],
      segmentRules: {
        abTest: true,
        variant: 'A',
        testPercentage,
        winnerMetric,
      },
    },
  });

  // Create variant B campaign
  const campaignB = await prisma.emailCampaign.create({
    data: {
      projectId,
      name: `${name} - Variant B`,
      subject: variantB.subject,
      content: variantB.content,
      status: 'draft',
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      listIds: [],
      segmentRules: {
        abTest: true,
        variant: 'B',
        testPercentage,
        winnerMetric,
        linkedCampaignId: campaignA.id,
      },
    },
  });

  // Link campaigns
  await prisma.emailCampaign.update({
    where: { id: campaignA.id },
    data: {
      segmentRules: {
        abTest: true,
        variant: 'A',
        testPercentage,
        winnerMetric,
        linkedCampaignId: campaignB.id,
      },
    },
  });

  return {
    success: true,
    data: {
      abTest: {
        name,
        variantA: {
          id: campaignA.id,
          subject: variantA.subject,
        },
        variantB: {
          id: campaignB.id,
          subject: variantB.subject,
        },
        testPercentage,
        winnerMetric,
        status: 'draft',
      },
    },
  };
}

/**
 * Create a drip campaign
 */
async function createDripCampaign(params: unknown): Promise<ToolResult> {
  const validated = CreateDripCampaignSchema.parse(params);
  const { projectId, name, trigger, emails } = validated;

  // Create main drip campaign record
  const dripCampaign = await prisma.emailCampaign.create({
    data: {
      projectId,
      name: `[Drip] ${name}`,
      subject: `Automated: ${trigger}`,
      content: JSON.stringify(emails),
      status: 'draft',
      listIds: [],
      segmentRules: {
        isDrip: true,
        trigger,
        emailCount: emails.length,
      },
    },
  });

  // Create individual email campaigns for each step
  const createdEmails = await Promise.all(
    emails.map((email, index) =>
      prisma.emailCampaign.create({
        data: {
          projectId,
          name: `${name} - Email ${index + 1}`,
          subject: email.subject,
          content: email.content,
          status: 'draft',
          listIds: [],
          segmentRules: {
            isDripEmail: true,
            dripCampaignId: dripCampaign.id,
            sequence: index,
            delayDays: email.delayDays,
            trigger,
          },
        },
      })
    )
  );

  return {
    success: true,
    data: {
      dripCampaign: {
        id: dripCampaign.id,
        name,
        trigger,
        emailCount: emails.length,
        emails: createdEmails.map(e => ({
          id: e.id,
          subject: e.subject,
          delayDays: (e.segmentRules as any).delayDays,
        })),
      },
    },
  };
}

/**
 * Get campaign analytics
 */
async function getCampaignAnalytics(params: unknown): Promise<ToolResult> {
  const validated = GetCampaignAnalyticsSchema.parse(params);
  const { campaignId } = validated;

  const campaign = await prisma.emailCampaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign) {
    throw new Error('Campaign not found');
  }

  const openRate = campaign.sentCount > 0
    ? (campaign.openedCount / campaign.sentCount) * 100
    : 0;

  const clickRate = campaign.sentCount > 0
    ? (campaign.clickedCount / campaign.sentCount) * 100
    : 0;

  const unsubscribeRate = campaign.sentCount > 0
    ? (campaign.unsubscribeCount / campaign.sentCount) * 100
    : 0;

  return {
    success: true,
    data: {
      campaign: {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        sentAt: campaign.sentAt,
      },
      metrics: {
        sent: campaign.sentCount,
        opened: campaign.openedCount,
        clicked: campaign.clickedCount,
        unsubscribed: campaign.unsubscribeCount,
        openRate: parseFloat(openRate.toFixed(2)),
        clickRate: parseFloat(clickRate.toFixed(2)),
        unsubscribeRate: parseFloat(unsubscribeRate.toFixed(2)),
      },
    },
  };
}

/**
 * List all campaigns for a project
 */
async function listCampaigns(params: unknown): Promise<ToolResult> {
  const { projectId } = z.object({ projectId: z.string().uuid() }).parse(params);

  const campaigns = await prisma.emailCampaign.findMany({
    where: { projectId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return {
    success: true,
    data: {
      campaigns: campaigns.map(c => ({
        id: c.id,
        name: c.name,
        subject: c.subject,
        status: c.status,
        recipientCount: c.recipientCount,
        sentCount: c.sentCount,
        openedCount: c.openedCount,
        clickedCount: c.clickedCount,
        scheduledAt: c.scheduledAt,
        sentAt: c.sentAt,
        createdAt: c.createdAt,
      })),
    },
  };
}
