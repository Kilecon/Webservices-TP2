import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { RECIPE_STATUSES, type RecipeStatus } from '@recipes/contracts';

@Schema({ timestamps: true })
export class Recipe {
  @Prop({ required: true })
  ownerId!: string;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, type: [String] })
  ingredients!: string[];

  @Prop({ required: true, type: [String] })
  steps!: string[];

  createdAt!: Date;

  /** Written by the enricher, empty until then */
  @Prop({ default: '' })
  description!: string;

  /** Set on creation, not by default: the recipes from before the enrichment have none */
  @Prop({ enum: RECIPE_STATUSES, type: String })
  status?: RecipeStatus;
}

export const RecipeSchema = SchemaFactory.createForClass(Recipe);
