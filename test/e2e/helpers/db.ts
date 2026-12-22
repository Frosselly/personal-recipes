import { drizzle } from 'drizzle-orm/libsql';
import * as schema from '../../../src/lib/server/db/schema';
import { relations } from '../../../src/lib/server/db/relations.ts';
import process from 'node:process';

const databaseUrl = process.env.DATABASE_URL ?? 'file:test.db';

export const db = drizzle(databaseUrl, { relations });

export const OWNER = {
	email: 'e2e@gmail.com',
	username: 'e2e-owner',
	role: 'admin' as const
};

/** Delete recipe data but KEEP users, so the saved login stays valid. */
export async function resetRecipes() {
	// child tables first, to respect foreign keys
	await db.delete(schema.stepImages);
	await db.delete(schema.steps);
	await db.delete(schema.recipeIngredients);
	await db.delete(schema.recipeCategories);
	await db.delete(schema.recipes);
	await db.delete(schema.ingredients);
	await db.delete(schema.categories);
}

export async function seedOwner() {
	const existing = await db.query.users.findFirst({
		where: { username: OWNER.username } // adjust to your query style; or use eq() from drizzle-orm
	});
	if (existing) return existing;
	const [user] = await db.insert(schema.users).values(OWNER).returning();
	return user;
}

export async function seedRecipe(overrides?: { title?: string }) {
	const owner = await seedOwner();

	await db
		.insert(schema.categories)
		.values([{ name: 'Dessert' }, { name: 'Soup' }])
		.onConflictDoNothing();

	const [recipe] = await db
		.insert(schema.recipes)
		.values({
			title: overrides?.title ?? `Seeded Pancakes ${Date.now()}`,
			description: 'Seeded description',
			prepTime: 10,
			cookTime: 15,
			servings: 4,
			userid: owner.id
		})
		.returning();

	const [ingredient] = await db
		.insert(schema.ingredients)
		.values({ name: 'Flour' })
		.onConflictDoUpdate({
			target: schema.ingredients.name,
			set: { name: 'Flour' }
		})
		.returning();

	await db.insert(schema.recipeIngredients).values({
		recipeId: recipe.id,
		ingredientId: ingredient.id,
		amount: 200,
		unit: 'g',
		sortOrder: 0
	});

	await db.insert(schema.steps).values({
		recipeId: recipe.id,
		stepNr: 1,
		description: 'Mix ingredients'
	});

	return recipe;
}

export async function countRows(table: 'recipes' | 'steps' | 'stepImages') {
	const rows = await db.select().from(schema[table]);
	return rows.length;
}
