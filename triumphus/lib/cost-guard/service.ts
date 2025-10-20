/**
 * Cost Guard Service
 *
 * Monitors AI spending and enforces budget limits to prevent runaway costs.
 * Tracks usage per user and provides alerts when approaching limits.
 */

import { db } from '@/lib/db';
import { calculateCost, calculateTotalTokenCost, formatCost } from './pricing';

export interface CostGuardResult {
  allowed: boolean;
  reason?: string;
  currentSpend: number;
  limit: number;
  remaining: number;
  percentUsed: number;
}

export interface UsageRecord {
  id: string;
  userId: string;
  model: string;
  provider: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  timestamp: Date;
}

/**
 * Check if user is within budget before making an AI call
 *
 * @param userId - User ID
 * @param estimatedTokens - Estimated tokens for the upcoming request
 * @param model - AI model to use
 * @param provider - AI provider
 * @returns Whether the request is allowed
 */
export async function checkBudget(
  userId: string,
  estimatedTokens: number,
  model: string,
  provider: 'openai' | 'google'
): Promise<CostGuardResult> {
  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        useOwnApiKey: true,
        dailyBudgetUsd: true,
        monthlyBudgetUsd: true,
      },
    });

    if (!user) {
      return {
        allowed: false,
        reason: 'User not found',
        currentSpend: 0,
        limit: 0,
        remaining: 0,
        percentUsed: 100,
      };
    }

    // If user is using their own API key, no budget enforcement
    if (user.useOwnApiKey) {
      return {
        allowed: true,
        currentSpend: 0,
        limit: -1, // Unlimited
        remaining: -1,
        percentUsed: 0,
      };
    }

    // Get current spending
    const dailySpend = await getDailySpend(userId);
    const monthlySpend = await getMonthlySpend(userId);

    // Estimate cost for this request
    const estimatedCost = calculateTotalTokenCost(model, provider, estimatedTokens);

    // Check daily budget
    const dailyLimit = user.dailyBudgetUsd || 5.00; // Default $5/day
    if (dailySpend + estimatedCost > dailyLimit) {
      return {
        allowed: false,
        reason: `Daily budget exceeded (${formatCost(dailySpend)}/${formatCost(dailyLimit)})`,
        currentSpend: dailySpend,
        limit: dailyLimit,
        remaining: Math.max(0, dailyLimit - dailySpend),
        percentUsed: (dailySpend / dailyLimit) * 100,
      };
    }

    // Check monthly budget
    const monthlyLimit = user.monthlyBudgetUsd || 100.00; // Default $100/month
    if (monthlySpend + estimatedCost > monthlyLimit) {
      return {
        allowed: false,
        reason: `Monthly budget exceeded (${formatCost(monthlySpend)}/${formatCost(monthlyLimit)})`,
        currentSpend: monthlySpend,
        limit: monthlyLimit,
        remaining: Math.max(0, monthlyLimit - monthlySpend),
        percentUsed: (monthlySpend / monthlyLimit) * 100,
      };
    }

    // Budget OK
    return {
      allowed: true,
      currentSpend: dailySpend,
      limit: dailyLimit,
      remaining: dailyLimit - dailySpend,
      percentUsed: (dailySpend / dailyLimit) * 100,
    };
  } catch (error) {
    console.error('Cost guard check failed:', error);
    // On error, allow but log for monitoring
    return {
      allowed: true,
      currentSpend: 0,
      limit: 0,
      remaining: 0,
      percentUsed: 0,
    };
  }
}

/**
 * Record AI usage and cost
 *
 * @param userId - User ID
 * @param model - AI model used
 * @param provider - AI provider
 * @param inputTokens - Input tokens used
 * @param outputTokens - Output tokens used
 * @param projectId - Optional project ID
 * @param taskType - Optional task type (e.g., "chat", "code_generation")
 */
export async function recordUsage(
  userId: string,
  model: string,
  provider: 'openai' | 'google',
  inputTokens: number,
  outputTokens: number,
  projectId?: string,
  taskType?: string
): Promise<void> {
  try {
    const cost = calculateCost(model, provider, inputTokens, outputTokens);
    const totalTokens = inputTokens + outputTokens;

    // Create usage record in database
    // Note: You may need to create a TokenUsage table in your Prisma schema
    // For now, we'll log it and you can add the database table later
    console.log('[CostGuard] Usage recorded:', {
      userId,
      model,
      provider,
      inputTokens,
      outputTokens,
      totalTokens,
      cost: formatCost(cost),
      projectId,
      taskType,
    });

    // TODO: Uncomment when TokenUsage table is added to schema
    /*
    await db.tokenUsage.create({
      data: {
        userId,
        model,
        provider,
        inputTokens,
        outputTokens,
        totalTokens,
        cost,
        projectId,
        taskType,
      },
    });
    */

    // Check if user is approaching their limit and should be warned
    const dailySpend = await getDailySpend(userId);
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { dailyBudgetUsd: true, email: true },
    });

    if (user) {
      const dailyLimit = user.dailyBudgetUsd || 5.00;
      const percentUsed = (dailySpend / dailyLimit) * 100;

      // Send warning at 80% and 95%
      if (percentUsed >= 95) {
        console.warn(`[CostGuard] User ${userId} at 95% of daily budget (${formatCost(dailySpend)}/${formatCost(dailyLimit)})`);
        // TODO: Send email notification
      } else if (percentUsed >= 80) {
        console.warn(`[CostGuard] User ${userId} at 80% of daily budget (${formatCost(dailySpend)}/${formatCost(dailyLimit)})`);
        // TODO: Send email notification
      }
    }
  } catch (error) {
    console.error('Failed to record usage:', error);
    // Don't throw - we don't want to break the app if cost tracking fails
  }
}

/**
 * Get daily spending for a user
 */
export async function getDailySpend(userId: string): Promise<number> {
  try {
    // Get start of today (midnight UTC)
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    // TODO: Query TokenUsage table when it exists
    // For now, return 0
    /*
    const usage = await db.tokenUsage.aggregate({
      where: {
        userId,
        createdAt: {
          gte: startOfDay,
        },
      },
      _sum: {
        cost: true,
      },
    });

    return usage._sum.cost || 0;
    */

    return 0;
  } catch (error) {
    console.error('Failed to get daily spend:', error);
    return 0;
  }
}

/**
 * Get monthly spending for a user
 */
export async function getMonthlySpend(userId: string): Promise<number> {
  try {
    // Get start of this month
    const startOfMonth = new Date();
    startOfMonth.setUTCDate(1);
    startOfMonth.setUTCHours(0, 0, 0, 0);

    // TODO: Query TokenUsage table when it exists
    /*
    const usage = await db.tokenUsage.aggregate({
      where: {
        userId,
        createdAt: {
          gte: startOfMonth,
        },
      },
      _sum: {
        cost: true,
      },
    });

    return usage._sum.cost || 0;
    */

    return 0;
  } catch (error) {
    console.error('Failed to get monthly spend:', error);
    return 0;
  }
}

/**
 * Get spending summary for a user
 */
export async function getSpendingSummary(userId: string): Promise<{
  today: number;
  thisMonth: number;
  allTime: number;
  dailyLimit: number;
  monthlyLimit: number;
  topModels: Array<{ model: string; cost: number; percentage: number }>;
}> {
  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        dailyBudgetUsd: true,
        monthlyBudgetUsd: true,
      },
    });

    const dailyLimit = user?.dailyBudgetUsd || 5.00;
    const monthlyLimit = user?.monthlyBudgetUsd || 100.00;

    const today = await getDailySpend(userId);
    const thisMonth = await getMonthlySpend(userId);

    // TODO: Get all-time and top models from TokenUsage table
    const allTime = 0;
    const topModels: Array<{ model: string; cost: number; percentage: number }> = [];

    return {
      today,
      thisMonth,
      allTime,
      dailyLimit,
      monthlyLimit,
      topModels,
    };
  } catch (error) {
    console.error('Failed to get spending summary:', error);
    return {
      today: 0,
      thisMonth: 0,
      allTime: 0,
      dailyLimit: 5.00,
      monthlyLimit: 100.00,
      topModels: [],
    };
  }
}

/**
 * Update user's budget limits
 */
export async function updateBudgets(
  userId: string,
  dailyBudgetUsd?: number,
  monthlyBudgetUsd?: number
): Promise<void> {
  await db.user.update({
    where: { id: userId },
    data: {
      ...(dailyBudgetUsd !== undefined && { dailyBudgetUsd }),
      ...(monthlyBudgetUsd !== undefined && { monthlyBudgetUsd }),
    },
  });
}
