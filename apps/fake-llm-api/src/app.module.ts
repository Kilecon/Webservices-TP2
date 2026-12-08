import { Module } from '@nestjs/common';

import { FakeLlmController } from './fake-llm.controller.js';

@Module({ controllers: [FakeLlmController] })
export class AppModule {}
