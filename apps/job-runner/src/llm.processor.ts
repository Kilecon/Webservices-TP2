import type { LlmJobData } from '@recipes/contracts';
import type { Job } from 'bullmq';

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { LLM_QUEUE, Subjects } from '@recipes/contracts';
import { MessagingService } from '@recipes/messaging';

import { LlmClient } from './llm.client.js';

@Processor(LLM_QUEUE)
export class LlmProcessor extends WorkerHost {
  constructor(
    private readonly llm: LlmClient,
    private readonly messaging: MessagingService,
  ) {
    super();
  }

  async process({ data }: Job<LlmJobData>): Promise<void> {
    const { prompt, recipeId, system } = data;
    const text = await this.llm.generate(system, prompt);
    await this.messaging.publish(Subjects.TextGenerated, { recipeId, text });
  }
}
