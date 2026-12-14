// import { test, expect } from '@playwright/test';

// test.describe('guest demo mode (F-15)', () => {
// 	test.use({ storageState: { cookies: [], origins: [] } }); // not logged in

// 	test('guest changes are not persisted', async ({ page }) => {
// 		const title = `Demo ${Date.now()}`;
// 		await page.goto('/manage');
// 		await page.getByLabel('Name', { exact: true }).fill(title);
// 		await page.getByLabel('Description').fill('Fluffy weekend pancakes');
// 		await page.getByLabel('Ingredient name').first().fill('Flour');
// 		await page.getByLabel('Amount').first().fill('200');
// 		await page.getByLabel('Unit').first().fill('g');
// 		await page.getByLabel('Step ').first().fill('Mix everything');
// 		await page.getByRole('button', { name: 'Add recipe' }).click();

// 		await page.goto('/');
// 		await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
// 	});
// });
