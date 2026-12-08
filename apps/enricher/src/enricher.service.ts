import type { LlmJobData, RecipeCreated } from '@recipes/contracts';
import type { Queue } from 'bullmq';

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { LLM_JOB, LLM_QUEUE, Subjects } from '@recipes/contracts';
import { MessagingService } from '@recipes/messaging';

import { buildPrompt } from './prompts.js';

@Injectable()
export class EnricherService implements OnApplicationBootstrap {
  constructor(
    @InjectQueue(LLM_QUEUE)
    private readonly llmQueue: Queue<LlmJobData>,
    private readonly messaging: MessagingService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.messaging.consume(Subjects.RecipeCreated, (event) =>
      this.onRecipeCreated(event),
    );
  }

  private async onRecipeCreated(recipe: RecipeCreated): Promise<void> {
    await this.llmQueue.add(LLM_JOB, {
      recipeId: recipe.recipeId,
      ...buildPrompt(recipe),
    });
  }
}
