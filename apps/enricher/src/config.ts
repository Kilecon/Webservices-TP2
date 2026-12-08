import { env, loadEnvFile } from '@recipes/config';

loadEnvFile();

export const config = {
  natsUrl: env(
    'NATS_URL',
    `nats://${env('NATS_HOST', 'localhost')}:${env('NATS_PORT', '4222')}`,
  ),
  redisUrl: env(
    'REDIS_URL',
    `redis://${env('REDIS_HOST', 'localhost')}:${env('REDIS_PORT', '6379')}`,
  ),
};
