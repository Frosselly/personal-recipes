import type { Category } from '$lib/schemas/models';
import { db } from '$lib/server/db';

export async function getCategories(): Promise<Category[]> {
	return await db.query.categories.findMany();
}
