import type { CreateRecipeModel } from '$lib/schemas/models';
import type { DbClient } from '$lib/server/db';
import { recipes } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export async function findRecipe(db: DbClient, id: string) {
	return db.select().from(recipes).where(eq(recipes.id, id)).get();
}

export async function createRecipe(
	db: DbClient,
	data: CreateRecipeModel & { imageUrl: string; id: string }
) {
	return db
		.insert(recipes)
		.values({
			id: data.id,
			title: data.title,
			description: data.description,
			cookTime: data.cookTime,
			prepTime: data.prepTime,
			servings: data.servings,
			imageUrl: data.imageUrl ?? null,
			notes: data.notes ?? null,
			userid: data.userId
		})
		.get();
}

export async function findRecipeMediaPaths(db: DbClient, recipeId: string) {
	const recipe = await db.query.recipes.findFirst({
		where: { id: recipeId },
		columns: {
			id: true,
			imageUrl: true
		},
		with: {
			steps: {
				columns: { id: true },
				with: {
					step_images: {
						columns: { imageUrl: true }
					}
				}
			}
		}
	});

	if (!recipe) return null;

	return {
		id: recipe.id,
		coverImageUrl: recipe.imageUrl,
		stepImageUrls: recipe.steps.flatMap((s) =>
			s.step_images.map((img) => img.imageUrl)
		)
	};
}
