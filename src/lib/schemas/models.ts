import * as v from 'valibot';
import { recipes as recipeDBSchema } from '$lib/server/db/schema';

import {
	CreateRecipeSchema,
	RecipePagingSchema,
	UpdateRecipeSchema,
	CreateStepSchema
} from './recipe';

export interface Ingredient {
	name: string;
	amount: number;
	unit: string;
}

export type RecipePagingRequest = v.InferOutput<typeof RecipePagingSchema>;

export type CreateRecipeModel = v.InferOutput<typeof CreateRecipeSchema>;
export type UpdateRecipeModel = v.InferOutput<typeof UpdateRecipeSchema>;
export type StepModel = v.InferOutput<typeof CreateStepSchema>;

export interface PagingResponse<T = unknown> {
	page: number;
	limit: number;
	total: number;
	items: T[];
	query: Record<string, unknown>;
}
export type SectionGroup<T> = {
	sectionName?: string | null;
	items: T[];
};

export type RecipeIngredientItem = {
	sectionName?: string | null;
	name: string;
	amount: number;
	unit?: string | null;
};

export type RecipeStepItem = {
	sectionName?: string | null;
	description: string;
	images: (string | { imageUrl: string })[];
};

export type Recipe = typeof recipeDBSchema.$inferSelect & {
	ingredients: SectionGroup<RecipeIngredientItem>[];
	steps: SectionGroup<RecipeStepItem>[];
	categories: { name: string }[];
	author: { username: string };
};
export type StepImageItem =
	| { type: 'existing'; url: string }
	| { type: 'new'; file: File; previewUrl: string };

export type FormStep = {
	sectionName?: string;
	description: string;
	images?: StepImageItem[];
};

export type RecipeFormState = Omit<
	CreateRecipeModel,
	'userId' | 'steps' | 'image'
> & {
	steps: FormStep[];
};

// export interface CreateRecipeModel {
// 	title: string;
// 	description?: string;
// 	servings?: number;
// 	image?: File;
// 	cookTime: number;
// 	prepTime: number;
// 	notes?: string;
// 	ingredients: Ingredient[];
// 	steps: string[];
// 	userId: string;
// 	category?: 'dessert' | 'dinner';
// }
