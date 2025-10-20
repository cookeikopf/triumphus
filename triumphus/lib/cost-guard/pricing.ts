/**
 * AI Model Pricing Configuration
 *
 * Pricing as of October 2025
 * Prices are per 1M tokens (input/output) in USD
 */

export interface ModelPricing {
  inputPer1M: number;  // Cost per 1M input tokens
  outputPer1M: number; // Cost per 1M output tokens
}

/**
 * OpenAI Model Pricing
 */
export const OPENAI_PRICING: Record<string, ModelPricing> = {
  // GPT-4 Models
  'gpt-4': {
    inputPer1M: 30.00,
    outputPer1M: 60.00,
  },
  'gpt-4-32k': {
    inputPer1M: 60.00,
    outputPer1M: 120.00,
  },
  'gpt-4-turbo': {
    inputPer1M: 10.00,
    outputPer1M: 30.00,
  },
  'gpt-4-turbo-preview': {
    inputPer1M: 10.00,
    outputPer1M: 30.00,
  },

  // GPT-3.5 Models
  'gpt-3.5-turbo': {
    inputPer1M: 0.50,
    outputPer1M: 1.50,
  },
  'gpt-3.5-turbo-16k': {
    inputPer1M: 3.00,
    outputPer1M: 4.00,
  },

  // O1 Models (reasoning models)
  'o1-preview': {
    inputPer1M: 15.00,
    outputPer1M: 60.00,
  },
  'o1-mini': {
    inputPer1M: 3.00,
    outputPer1M: 12.00,
  },
};

/**
 * Google AI (Gemini) Model Pricing
 */
export const GOOGLE_PRICING: Record<string, ModelPricing> = {
  'gemini-1.5-pro': {
    inputPer1M: 3.50,
    outputPer1M: 10.50,
  },
  'gemini-1.5-flash': {
    inputPer1M: 0.35,
    outputPer1M: 1.05,
  },
  'gemini-1.0-pro': {
    inputPer1M: 0.50,
    outputPer1M: 1.50,
  },
};

/**
 * Calculate cost for token usage
 *
 * @param model - Model name (e.g., "gpt-4", "gemini-1.5-pro")
 * @param provider - AI provider ("openai" or "google")
 * @param inputTokens - Number of input tokens
 * @param outputTokens - Number of output tokens
 * @returns Cost in USD
 */
export function calculateCost(
  model: string,
  provider: 'openai' | 'google',
  inputTokens: number,
  outputTokens: number
): number {
  const pricing = provider === 'google' ? GOOGLE_PRICING[model] : OPENAI_PRICING[model];

  if (!pricing) {
    console.warn(`Unknown model pricing: ${provider}/${model}, using default rates`);
    // Default fallback pricing (approximate GPT-3.5-turbo rates)
    return (inputTokens * 0.50 + outputTokens * 1.50) / 1_000_000;
  }

  const inputCost = (inputTokens / 1_000_000) * pricing.inputPer1M;
  const outputCost = (outputTokens / 1_000_000) * pricing.outputPer1M;

  return inputCost + outputCost;
}

/**
 * Calculate cost for total tokens (when input/output split is not available)
 * Assumes 60% input, 40% output as a reasonable estimate
 */
export function calculateTotalTokenCost(
  model: string,
  provider: 'openai' | 'google',
  totalTokens: number
): number {
  const inputTokens = Math.floor(totalTokens * 0.6);
  const outputTokens = Math.floor(totalTokens * 0.4);
  return calculateCost(model, provider, inputTokens, outputTokens);
}

/**
 * Format cost as USD string
 */
export function formatCost(cost: number): string {
  if (cost < 0.01) {
    return `$${cost.toFixed(4)}`;
  }
  return `$${cost.toFixed(2)}`;
}

/**
 * Get model pricing info for display
 */
export function getModelPricing(
  model: string,
  provider: 'openai' | 'google'
): ModelPricing | null {
  return provider === 'google' ? GOOGLE_PRICING[model] : OPENAI_PRICING[model];
}
