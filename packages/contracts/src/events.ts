import type { RecipeStatus } from './recipe.js';

export const Subjects = {
  RecipeCreated: 'recipe.created',
  RecipeEnriched: 'recipe.enriched',
  TextFailed: 'text.failed',
  TextGenerated: 'text.generated',
} as const;

export interface RecipeCreated {
  ingredients: string[];
  recipeId: string;
  steps: string[];
  title: string;
}

export interface RecipeEnriched {
  description: string;
  recipeId: string;
  status: Extract<RecipeStatus, 'done' | 'failed'>;
}

export interface TextFailedEvent {
  reason: string;
  recipeId: string;
}

export interface TextGenerated {
  recipeId: string;
  text: string;
}

export interface MessageMap {
  'recipe.created': RecipeCreated;
  'recipe.enriched': RecipeEnriched;
  'text.failed': TextFailedEvent;
  'text.generated': TextGenerated;
}

export type Subject = keyof MessageMap;
