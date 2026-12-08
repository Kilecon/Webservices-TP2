import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { LLM_QUEUE } from '@recipes/contracts';
import { MessagingModule } from '@recipes/messaging';

import { config } from './config.js';
import { EnricherService } from './enricher.service.js';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: config.redisHost,
        port: config.redisPort,
      },
    }),
    BullModule.registerQueue({ name: LLM_QUEUE }),
    MessagingModule.forRoot({
      service: 'enricher',
      servers: config.natsUrl,
    }),
  ],
  providers: [EnricherService],
})
export class AppModule {}
