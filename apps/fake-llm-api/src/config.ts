import { env, loadEnvFile } from '@recipes/config';

loadEnvFile();

const failureRate = Number(env('FAKE_FAILURE_RATE', '0'));
if (!Number.isFinite(failureRate) || failureRate < 0 || failureRate > 1) {
  throw new Error('FAKE_FAILURE_RATE must be a number between 0 and 1');
}

export const config = {
  failureRate,
  port: Number(env('FAKE_LLM_PORT', '4010')),
};
