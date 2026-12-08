import type { RecipeStatus } from './recipe.js';

export const Subjects = {
  RecipeCreated: 'recipe.created',
  RecipeEnriched: 'recipe.enriched',
  TextFailed: 'text.failed',
  TextGenerated: 'text.generated',
} as const;

export interface RecipeCreatedEvent {
  ingredients: string[];
  recipeId: string;
  steps: string[];
  title: string;
}

export interface RecipeEnrichedEvent {
  description: string;
  recipeId: string;
  status: Extract<RecipeStatus, 'done' | 'failed'>;
}

export interface TextFailedEvent {
  reason: string;
  recipeId: string;
}

export interface TextGeneratedEvent {
  recipeId: string;
  text: string;
}

export interface MessageMap {
  'recipe.created': RecipeCreatedEvent;
  'recipe.enriched': RecipeEnrichedEvent;
  'text.failed': TextFailedEvent;
  'text.generated': TextGeneratedEvent;
}

export type Subject = keyof MessageMap;
