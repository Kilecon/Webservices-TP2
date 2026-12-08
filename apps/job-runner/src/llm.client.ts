import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

import { config } from './config.js';

@Injectable()
export class LlmClient {
  private readonly client = new OpenAI({
    apiKey: config.llmApiKey,
    baseURL: config.llmBaseUrl,
  });

  async generate(system: string, prompt: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      messages: [
        { content: system, role: 'system' },
        { content: prompt, role: 'user' },
      ],
      model: config.llmModel,
    });
    const text = response.choices[0]?.message.content;
    if (!text?.trim()) throw new Error('LLM returned an empty completion');

    return text;
  }
}
