import type { LlmJobData, RecipeCreated } from '@recipes/contracts';

export function buildPrompt(
  recipe: RecipeCreated,
): Pick<LlmJobData, 'prompt' | 'system'> {
  return {
    prompt: [
      `Titre : ${recipe.title}`,
      'Ingrédients :',
      ...recipe.ingredients.map((ingredient) => `- ${ingredient}`),
      'Étapes :',
      ...recipe.steps.map((step, index) => `${index + 1}. ${step}`),
    ].join('\n'),
    system:
      'Rédige une description concise et attrayante de la recette en français. N’invente aucun ingrédient.',
  };
}
