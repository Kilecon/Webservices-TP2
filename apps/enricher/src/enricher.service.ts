import type { Queue } from 'bullmq';

import { InjectQueue } from '@nestjs/bullmq';
import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import {
  LLM_JOB,
  LLM_JOB_OPTIONS,
  LLM_QUEUE,
  Subjects,
} from '@recipes/contracts';
import { MessagingService } from '@recipes/messaging';

@Injectable()
export class EnricherService implements OnApplicationBootstrap {
  private readonly logger = new Logger(EnricherService.name);

  constructor(
    @InjectQueue(LLM_QUEUE) private readonly jobs: Queue,
    private readonly messaging: MessagingService,
  ) {}

  onApplicationBootstrap(): void {
    void this.messaging
      .consume(Subjects.RecipeCreated, async (event) => {
        await this.jobs.add(
          LLM_JOB,
          {
            prompt: createPrompt(event.title, event.ingredients, event.steps),
            recipeId: event.recipeId,
            system:
              'Rédige une description concise et attrayante de la recette en français. N’invente aucun ingrédient.',
          },
          LLM_JOB_OPTIONS,
        );
      })
      .catch((error: unknown) => {
        this.logger.error(
          'Recipe-created consumer stopped unexpectedly',
          error instanceof Error ? error.stack : String(error),
        );
      });
  }
}

function createPrompt(
  title: string,
  ingredients: string[],
  steps: string[],
): string {
  return [
    `Titre : ${title}`,
    'Ingrédients :',
    ...ingredients.map((ingredient) => `- ${ingredient}`),
    'Étapes :',
    ...steps.map((step, index) => `${index + 1}. ${step}`),
  ].join('\n');
}
