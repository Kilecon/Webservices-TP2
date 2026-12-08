import type { JobsOptions } from 'bullmq';

export const LLM_QUEUE = 'llm';
export const LLM_JOB = 'generate';

export interface LlmJobData {
  prompt: string;
  recipeId: string;
  system: string;
}

export const LLM_JOB_OPTIONS: JobsOptions = {
  attempts: 3,
  backoff: { delay: 1000, type: 'exponential' },
  removeOnComplete: { age: 3600 },
  removeOnFail: { age: 24 * 3600 },
};
