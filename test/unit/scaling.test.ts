import { describe, it, expect } from 'vitest';
import { scaleAmount } from '$lib/utils/scaling'; // wherever your logic lives

describe('scaleAmount (F-11)', () => {
	it.each([
		[200, 4, 8, 400],
		[1, 4, 2, 0.5],
		[0, 4, 8, 0],
		[3, 3, 3, 3]
	])('%d at %d servings → %d servings = %d', (amount, from, to, expected) => {
		expect(scaleAmount(amount, from, to)).toBeCloseTo(expected);
	});

	it('does not divide by zero', () => {
		expect(() => scaleAmount(1, 0, 4)).not.toThrow();
	});
});
