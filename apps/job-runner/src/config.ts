import { env, loadEnvFile } from '@recipes/config';

loadEnvFile();

export const config = {
  llmApiKey: env('LLM_API_KEY', 'local-fake-key'),
  llmBaseUrl: env(
    'LLM_BASE_URL',
    `http://localhost:${env('FAKE_LLM_PORT', '4010')}/v1`,
  ),
  llmModel: env('LLM_MODEL', 'fake-llm'),
  natsUrl: env(
    'NATS_URL',
    `nats://${env('NATS_HOST', 'localhost')}:${env('NATS_PORT', '4222')}`,
  ),
  redisUrl: env(
    'REDIS_URL',
    `redis://${env('REDIS_HOST', 'localhost')}:${env('REDIS_PORT', '6379')}`,
  ),
};
