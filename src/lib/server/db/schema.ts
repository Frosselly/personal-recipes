import { sqliteTable as table } from 'drizzle-orm/sqlite-core';
import * as t from 'drizzle-orm/sqlite-core';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';

export const users = table('users', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	googleId: t.text('google_id').unique(),
	email: t.text().unique().notNull(),
	username: t.text().notNull(),
	role: t.text().$type<'user' | 'admin'>().default('user').notNull()
});

export const authSession = table('auth_session', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	userId: t
		.text('user_id')
		.references((): AnySQLiteColumn => users.id, { onDelete: 'cascade' })
		.notNull(),
	secretHash: t
		.blob('secret_hash', { mode: 'buffer' })
		.$type<Uint8Array>()
		.notNull(),
	tokenLastVerifiedAt: t
		.integer('token_last_verified_at', { mode: 'timestamp' })
		.notNull(),
	createdAt: t.integer('created_at', { mode: 'timestamp' }).notNull()
});

export const recipes = table('recipes', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	title: t.text().notNull(),
	description: t.text(),
	createdAt: t
		.integer('created_at', { mode: 'timestamp' })
		.$defaultFn(() => new Date()),
	updatedAt: t
		.integer('updated_at', { mode: 'timestamp' })
		.$defaultFn(() => new Date()),
	cookTime: t.integer('cook_time').notNull(),
	prepTime: t.integer('prep_time').notNull(),
	servings: t.integer('servings').notNull(),
	imageUrl: t.text('image_url'),
	notes: t.text(),
	userid: t.text('user_id').references((): AnySQLiteColumn => users.id)
});

export const recipeIngredients = table('recipe_ingredients', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	recipeId: t
		.text('recipe_id')
		.references((): AnySQLiteColumn => recipes.id, { onDelete: 'cascade' }),
	ingredientId: t
		.text('ingredient_id')
		.references((): AnySQLiteColumn => ingredients.id),
	sectionName: t.text('section_name'),
	sortOrder: t.integer('sort_order').notNull().default(0),
	amount: t.real().notNull(),
	unit: t.text()
});

export const recipeCategories = table('recipe_categories', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	recipeId: t
		.text('recipe_id')
		.references((): AnySQLiteColumn => recipes.id, { onDelete: 'cascade' }),
	categoryId: t
		.text('category_id')
		.references((): AnySQLiteColumn => categories.id)
});

export const ingredients = table('ingredients', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name: t.text().notNull().unique()
});

export const steps = table('steps', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	sectionName: t.text('section_name'),
	stepNr: t.int(),
	sortOrder: t.integer('sort_order').notNull().default(0),
	description: t.text(),
	recipeId: t
		.text('recipe_id')
		.references((): AnySQLiteColumn => recipes.id, { onDelete: 'cascade' })
});

export const stepImages = table('step_images', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	imageUrl: t.text('image_url').notNull(),
	stepId: t
		.text('step_id')
		.notNull()
		.references((): AnySQLiteColumn => steps.id, { onDelete: 'cascade' })
});

export const categories = table('categories', {
	id: t
		.text()
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name: t.text({ length: 50 }).notNull().unique(),
	createdAt: t
		.integer('created_at', { mode: 'timestamp' })
		.$defaultFn(() => new Date())
});
