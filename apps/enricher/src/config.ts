import { env, loadEnvFile } from '@recipes/config';

loadEnvFile();

export const config = {
  natsUrl: env(
    'NATS_URL',
    `nats://${env('NATS_HOST', 'localhost')}:${env('NATS_PORT', '4222')}`,
  ),
  redisHost: env('REDIS_HOST', 'localhost'),
  redisPort: Number(env('REDIS_PORT', '6379')),
};
