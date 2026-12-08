import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { LLM_QUEUE } from '@recipes/contracts';
import { MessagingModule } from '@recipes/messaging';

import { config } from './config.js';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: config.redisHost,
        port: config.redisPort,
      },
    }),
    BullModule.registerQueue({ name: LLM_QUEUE }),
    MessagingModule.forRoot({ servers: config.natsUrl }),
  ],
})
export class AppModule {}
