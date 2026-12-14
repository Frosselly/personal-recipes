import type { StepInput } from '$lib/schemas/recipe';
import type { DbClient } from '$lib/server/db';
import { steps } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export async function findSteps(db: DbClient, recipeId: string) {
	return db
		.select({
			stepNr: steps.stepNr,
			description: steps.description
		})
		.from(steps)
		.where(eq(steps.recipeId, recipeId))
		.orderBy(steps.stepNr);
}

export function assignStepNumbers<T extends { sectionName?: string }>(
	steps: T[]
): (T & { stepNr: number })[] {
	const counters = new Map<string | null, number>();

	return steps.map((s) => {
		const key = s.sectionName ?? null;
		const n = (counters.get(key) ?? 0) + 1;
		counters.set(key, n);
		return { ...s, stepNr: n };
	});
}
