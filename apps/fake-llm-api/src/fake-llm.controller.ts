import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomInt, randomUUID } from 'node:crypto';
import { setTimeout } from 'node:timers/promises';

import { config } from './config.js';

interface ChatCompletionRequest {
  messages: { content: string; role: string }[];
  model?: string;
}

function isChatCompletionRequest(
  value: unknown,
): value is ChatCompletionRequest {
  if (typeof value !== 'object' || value === null || !('messages' in value)) {
    return false;
  }
  const { messages } = value;
  const model = 'model' in value ? value.model : undefined;

  return (
    Array.isArray(messages) &&
    messages.every(
      (message: unknown) =>
        typeof message === 'object' &&
        message !== null &&
        'role' in message &&
        typeof message.role === 'string' &&
        'content' in message &&
        typeof message.content === 'string',
    ) &&
    (model === undefined || typeof model === 'string')
  );
}

@Controller()
export class FakeLlmController {
  @Get('health')
  health(): { status: 'ok' } {
    return { status: 'ok' };
  }

  @Post('v1/chat/completions')
  async createCompletion(@Body() body: unknown) {
    if (!isChatCompletionRequest(body)) {
      throw new BadRequestException('Expected a chat messages array');
    }

    await setTimeout(randomInt(1000, 3001));
    if (randomInt(0, 1_000_000) / 1_000_000 < config.failureRate) {
      throw new ServiceUnavailableException('The fake LLM provider failed');
    }
    const content =
      'Une recette savoureuse, préparée simplement avec les ingrédients indiqués.';

    return {
      choices: [
        {
          finish_reason: 'stop',
          index: 0,
          message: { content, role: 'assistant' },
        },
      ],
      created: Math.floor(Date.now() / 1000),
      id: `chatcmpl-${randomUUID()}`,
      model: body.model ?? 'fake-llm',
      object: 'chat.completion',
      usage: {
        completion_tokens: 0,
        prompt_tokens: 0,
        total_tokens: 0,
      },
    };
  }
}
