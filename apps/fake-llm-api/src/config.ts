import { env, loadEnvFile } from '@recipes/config';

loadEnvFile();

export const config = {
  port: Number(env('FAKE_LLM_PORT', '4010')),
};
