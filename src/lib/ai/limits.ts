export const AI_DAILY_REQUEST_LIMIT = 50;

export function hasQuota(used: number, limit = AI_DAILY_REQUEST_LIMIT): boolean {
  return used < limit;
}

const SAO_PAULO_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Midnight in America/Sao_Paulo (UTC-3), returned as a UTC Date. */
export function startOfDaySaoPaulo(date = new Date()): Date {
  const local = new Date(date.getTime() - SAO_PAULO_OFFSET_MS);
  const utcMidnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  return new Date(utcMidnight + SAO_PAULO_OFFSET_MS);
}

export const USAGE_METRIC_AI_REQUEST = "ai_chat_request";
export const USAGE_METRIC_AI_PROMPT_TOKENS = "ai_chat_prompt_tokens";
export const USAGE_METRIC_AI_COMPLETION_TOKENS = "ai_chat_completion_tokens";
