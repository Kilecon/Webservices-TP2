import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { redisConnection } from '@recipes/config';
import { LLM_QUEUE } from '@recipes/contracts';

import { config } from './config.js';
import { LlmClient } from './llm.client.js';

@Module({
  imports: [
    BullModule.forRoot({
      connection: redisConnection(config.redisUrl),
    }),
    BullModule.registerQueue({ name: LLM_QUEUE }),
  ],
  providers: [LlmClient],
  exports: [LlmClient],
})
export class AppModule {}
