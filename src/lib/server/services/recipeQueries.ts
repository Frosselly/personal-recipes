import { db } from '$lib/server/db';
import { eq } from 'drizzle-orm';
import type {
	CreateRecipeModel,
	Recipe,
	RecipePagingRequest,
	UpdateRecipeModel
} from '$lib/schemas/models';
import {
	recipeCategories,
	recipeIngredients,
	recipes,
	stepImages,
	steps
} from '$lib/server/db/schema';
import {
	createRecipe,
	findRecipe,
	findRecipeMediaPaths
} from '../repositories/recipe.repository';

import { findOrCreateIngredients } from '../repositories/ingredient.repository';
import { findOrCreateCategories } from '../repositories/category.repository';
import {
	deleteImageBatch,
	deleteImageFolder,
	saveImage,
	saveImageBatch
} from './image.service';
import { assignStepNumbers } from '../repositories/steps.repository';
import type { RecipeSortingKey } from '$lib/schemas/recipe';
import { AppError, NotFoundError } from '../error';

// GET /recipe?searchParams
export async function getRecipes(params?: RecipePagingRequest) {
	console.log('called with: ', params);
	if (!params) {
		return await db.query.recipes.findMany({
			with: {
				author: true,
				categories: {
					columns: {
						name: true
					}
				}
			}
		});
	}

	if (!params.sort) params.sort = [];
	const preparedSorting = params.sort.reduce<
		Partial<Record<RecipeSortingKey, 'asc' | 'desc'>>
	>((result, sort) => {
		const descending = sort.startsWith('-');
		const field = sort.slice(1) as RecipeSortingKey;

		result[field] = descending ? 'desc' : 'asc';
		return result;
	}, {});

	const res = await db.query.recipes.findMany({
		where: {
			title: { like: `%${params.q}%` }
		},
		with: {
			author: true,
			categories: {
				columns: {
					name: true
				}
			}
		},
		orderBy: preparedSorting,
		offset: params.offset,
		limit: params.pageSize
	});
	return res;
}

// GET /recipe/[id]
export async function getRecipe(recipeId: string): Promise<Recipe | undefined> {
	const recipe = await db.query.recipes.findFirst({
		where: { id: recipeId },
		with: {
			ingredients: {
				with: { ingredient: true },
				orderBy: { sortOrder: 'asc' }
			},
			steps: {
				with: {
					step_images: true
				},
				orderBy: { sortOrder: 'asc' }
			},
			author: true,
			categories: true
		}
	});
	if (!recipe) return undefined;

	const groupBySection = <T extends { sectionName: string | null }>(
		items: T[]
	) => {
		const map = new Map<string | null, T[]>();
		for (const item of items) {
			const key = item.sectionName;
			if (!map.has(key)) map.set(key, []);
			map.get(key)!.push(item);
		}
		return Array.from(map, ([sectionName, items]) => ({ sectionName, items }));
	};

	return {
		...recipe,
		ingredients: groupBySection(
			recipe.ingredients
				.filter((ri) => ri.ingredient !== null)
				.map((ri) => ({
					sectionName: ri.sectionName,
					name: ri.ingredient!.name,
					amount: ri.amount,
					unit: ri.unit
				}))
		),
		steps: groupBySection(
			recipe.steps.map((s) => ({
				sectionName: s.sectionName,
				description: s.description ?? '',
				images: s.step_images.map((img) => img.imageUrl)
			}))
		),
		categories: recipe.categories.map((c) => ({ name: c.name }))
	};
}

// CREATE /recipe {body}

export async function insertRecipeWithIngredients(
	data: CreateRecipeModel,
	coverImageFile?: File
) {
	const recipeId = crypto.randomUUID();
	const savedFileUrls: string[] = [];

	try {
		const imageUrl = coverImageFile
			? await saveImage(coverImageFile, recipeId)
			: '';
		if (imageUrl) savedFileUrls.push(imageUrl);

		const preparedSteps = await Promise.all(
			assignStepNumbers(data.steps).map(async (s, idx) => {
				const stepId = crypto.randomUUID();
				const stepImageUrls = s.stepImages?.length
					? await saveImageBatch(s.stepImages, recipeId)
					: [];
				savedFileUrls.push(...stepImageUrls);
				console.log({
					row: {
						id: stepId,
						recipeId,
						sectionName: s.sectionName,
						stepNr: s.stepNr,
						sortOrder: idx,
						description: s.description
					},
					imageUrls: stepImageUrls
				});
				return {
					row: {
						id: stepId,
						recipeId,
						sectionName: s.sectionName,
						stepNr: s.stepNr,
						sortOrder: idx,
						description: s.description
					},
					imageUrls: stepImageUrls
				};
			})
		);
		console.log(preparedSteps);
		const stepRows = preparedSteps.map((p) => p.row);
		const stepImageRows = preparedSteps.flatMap((p) =>
			p.imageUrls.map((url) => ({
				stepId: p.row.id,
				imageUrl: url
			}))
		);

		await db.transaction(async (tx) => {
			await createRecipe(tx, { ...data, id: recipeId, imageUrl });

			if (data.ingredients.length > 0) {
				const ingredientRows = (
					await findOrCreateIngredients(tx, data.ingredients)
				).map((ingredient, idx) => ({
					...ingredient,
					recipeId,
					sortOrder: idx
				}));
				await tx.insert(recipeIngredients).values(ingredientRows);
			}

			if (stepRows.length > 0) {
				await tx.insert(steps).values(stepRows);
			}

			if (stepImageRows.length > 0) {
				await tx.insert(stepImages).values(stepImageRows);
			}

			if (data.categories && data.categories.length > 0) {
				const categoriesRows = (
					await findOrCreateCategories(tx, data.categories)
				).map((c) => ({ ...c, recipeId }));
				await tx.insert(recipeCategories).values(categoriesRows);
			}
		});
		return { recipeId };
	} catch (error) {
		if (savedFileUrls.length > 0) {
			await deleteImageBatch(savedFileUrls);
		}

		if (error instanceof AppError) {
			throw error;
		}

		throw new AppError(
			'Something went wrong while saving the recipe',
			500,
			'INTERNAL_ERROR'
		);
	}
}

// PATCH /recipe/[id] {body}
export async function updateRecipe(
	recipeId: string,
	data: UpdateRecipeModel,
	coverImageFile?: File,
	removeCoverImage?: boolean
) {
	const current = await findRecipeMediaPaths(db, recipeId);
	if (!current) throw new NotFoundError('Recipe');

	const newlySavedFiles: string[] = [];
	const filesToDeleteAfterCommit: string[] = [];

	try {
		let imageUrl: string | undefined = undefined;
		if (coverImageFile) {
			imageUrl = await saveImage(coverImageFile, recipeId);
			newlySavedFiles.push(imageUrl);
			if (current.coverImageUrl)
				filesToDeleteAfterCommit.push(current.coverImageUrl);
		} else if (removeCoverImage) {
			imageUrl = '';
			if (current.coverImageUrl)
				filesToDeleteAfterCommit.push(current.coverImageUrl);
		}

		let preparedSteps: {
			row: {
				id: string;
				recipeId: string;
				sectionName: string | undefined;
				stepNr: number;
				description: string;
			};
			imageUrls: string[];
		}[] = [];

		if (data.steps) {
			const retainedStepImageUrls = new Set<string>();

			preparedSteps = await Promise.all(
				assignStepNumbers(data.steps).map(async (s) => {
					const stepId = crypto.randomUUID();
					const finalImageUrls: string[] = [];

					for (const item of s.stepImages ?? []) {
						if (typeof item === 'string') {
							finalImageUrls.push(item);
							retainedStepImageUrls.add(item);
						} else if (item instanceof File) {
							const newUrl = await saveImage(item, recipeId);
							newlySavedFiles.push(newUrl);
							finalImageUrls.push(newUrl);
						}
					}

					return {
						row: {
							id: stepId,
							recipeId,
							sectionName: s.sectionName,
							stepNr: s.stepNr,
							description: s.description
						},
						imageUrls: finalImageUrls
					};
				})
			);

			for (const oldUrl of current.stepImageUrls) {
				if (!retainedStepImageUrls.has(oldUrl)) {
					filesToDeleteAfterCommit.push(oldUrl);
				}
			}
		}

		await db.transaction(async (rawTx) => {
			const tx = rawTx as unknown as typeof db;

			const { ingredients, categories, ...recipeFields } = data;

			await tx
				.update(recipes)
				.set({
					...recipeFields,
					...(imageUrl !== undefined ? { imageUrl } : {})
				})
				.where(eq(recipes.id, recipeId));

			if (ingredients) {
				await tx
					.delete(recipeIngredients)
					.where(eq(recipeIngredients.recipeId, recipeId));
				if (ingredients.length > 0) {
					const ingredientRows = (
						await findOrCreateIngredients(tx, ingredients)
					).map((ingredient) => ({ ...ingredient, recipeId }));
					await tx.insert(recipeIngredients).values(ingredientRows);
				}
			}

			if (data.steps) {
				await tx.delete(steps).where(eq(steps.recipeId, recipeId));

				if (preparedSteps.length > 0) {
					await tx.insert(steps).values(preparedSteps.map((p) => p.row));

					const stepImageRows = preparedSteps.flatMap((p) =>
						p.imageUrls.map((url) => ({ stepId: p.row.id, imageUrl: url }))
					);

					if (stepImageRows.length > 0) {
						await tx.insert(stepImages).values(stepImageRows);
					}
				}
			}

			if (categories) {
				await tx
					.delete(recipeCategories)
					.where(eq(recipeCategories.recipeId, recipeId));
				if (categories.length > 0) {
					const categoriesRows = (
						await findOrCreateCategories(tx, categories)
					).map((c) => ({ ...c, recipeId }));
					await tx.insert(recipeCategories).values(categoriesRows);
				}
			}
		});

		if (filesToDeleteAfterCommit.length > 0) {
			await deleteImageBatch(filesToDeleteAfterCommit);
		}
	} catch (error) {
		if (newlySavedFiles.length > 0) {
			await deleteImageBatch(newlySavedFiles);
		}
		throw error;
	}
}

// DEL /recipe/[id]
export async function deleteRecipe(recipeId: string) {
	const recipe = await findRecipe(db, recipeId);
	if (!recipe) return;

	await db.delete(recipes).where(eq(recipes.id, recipeId));

	await deleteImageFolder(recipeId).catch((err) =>
		console.error(`Failed to clean up image folder for recipe ${recipeId}`, err)
	);
}
