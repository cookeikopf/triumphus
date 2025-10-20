/**
 * Cost Guard Module
 *
 * Monitors and controls AI spending to prevent runaway costs.
 *
 * @example
 * ```ts
 * import { checkBudget, recordUsage } from '@/lib/cost-guard';
 *
 * // Before making an AI call
 * const check = await checkBudget(userId, 1000, 'gpt-4', 'openai');
 * if (!check.allowed) {
 *   throw new Error(check.reason);
 * }
 *
 * // After the AI call
 * await recordUsage(userId, 'gpt-4', 'openai', 800, 200, projectId, 'chat');
 * ```
 */

export {
  checkBudget,
  recordUsage,
  getDailySpend,
  getMonthlySpend,
  getSpendingSummary,
  updateBudgets,
  type CostGuardResult,
  type UsageRecord,
} from './service';

export {
  calculateCost,
  calculateTotalTokenCost,
  formatCost,
  getModelPricing,
  OPENAI_PRICING,
  GOOGLE_PRICING,
  type ModelPricing,
} from './pricing';
