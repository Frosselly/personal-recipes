import * as v from 'valibot';
import type { PageServerLoad } from './$types';
import { RecipePagingSchema } from '$lib/schemas/recipe';
import { getRecipes } from '$lib/server/services/recipeQueries';
import { getCategories } from '$lib/server/services/categoryQueries';

interface PageData {
	recipes?: Awaited<ReturnType<typeof getRecipes>>;
	categories?: Awaited<ReturnType<typeof getCategories>>;
}

export const load: PageServerLoad = async ({ url }) => {
	const searchParams = url.searchParams;

	const data: PageData = {};

	const q = searchParams.get('q');

	if (q) {
		const recipeParams = {
			q,
			offset: Number(searchParams.get('offset')) || undefined,
			pageSize: Number(searchParams.get('pageSize')) || undefined,
			sort: searchParams.get('sort') ?? undefined,
			categories: searchParams.get('categories') ?? undefined
		};

		const result = v.safeParse(RecipePagingSchema, recipeParams);

		if (result.success) {
			data.recipes = await getRecipes(result.output);
		} else {
			// const flattened = v.flatten(result.issues);
			// console.error('Failed to flattened', flattened.nested);
			data.recipes = await getRecipes();
		}
	} else {
		data.recipes = await getRecipes();
		data.categories = await getCategories();
	}

	return data;
};
