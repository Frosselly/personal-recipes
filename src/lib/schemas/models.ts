import * as v from 'valibot';
import { recipes as recipeDBSchema } from '$lib/server/db/schema';

import {
	CreateRecipeSchema,
	RecipePagingSchema,
	UpdateRecipeSchema,
	CreateStepSchema
} from './recipe';
import type { AuthSchema } from './auth';

export interface Ingredient {
	name: string;
	amount: number;
	unit: string;
}

export interface Category {
	name: string;
	id: string;
	createdAt: Date | null;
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
	images: string[];
};

export type RecipeBase = typeof recipeDBSchema.$inferSelect & {
	categories: { name: string }[];
	author: { username: string } | null;
};

export type RecipeSummary = RecipeBase;

export type Recipe = RecipeSummary & {
	ingredients: SectionGroup<RecipeIngredientItem>[];
	steps: SectionGroup<RecipeStepItem>[];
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

export type AuthSessionModel = v.InferOutput<typeof AuthSchema>;

export interface AuthSessionAndAuthSessionTokenModel {
	authSession: AuthSessionModel;
	authSessionToken: string;
}

export type UserModel = {
	id: string;
	googleId: string | null;
	email: string;
	username: string;
	role: 'user' | 'admin';
};
