export function scaleAmount(
	amount: number,
	baseServings: number,
	targetServings: number
): number {
	const factor = baseServings > 0 ? targetServings / baseServings : 1;
	return amount * factor;
}

export function formatAmount(value: number): string {
	return Number(value.toFixed(2)).toString();
}

export function stepNumber(
	groups: { items: unknown[] }[],
	groupIdx: number,
	itemIdx: number
): number {
	let count = 0;
	for (let g = 0; g < groupIdx; g++) count += groups[g].items.length;
	return count + itemIdx + 1;
}
