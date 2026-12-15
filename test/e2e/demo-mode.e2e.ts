// import { test, expect } from '@playwright/test';
// import { seedRecipe } from './helpers/db';

// test.describe('guest demo mode (F-15)', () => {
// 	test.use({ storageState: { cookies: [], origins: [] } });

// 	test('guest cannot access /manage to create a recipe', async ({ page }) => {
// 		await page.goto('/manage');

// 		await expect(page).not.toHaveURL(/\/manage/);
// 	});

// 	test('guest does not see edit or delete controls on a recipe page', async ({
// 		page
// 	}) => {
// 		const recipe = await seedRecipe({ title: `Public Pancakes ${Date.now()}` });

// 		await page.goto(`/${recipe.id}`);
// 		await expect(
// 			page.getByRole('heading', { name: recipe.title })
// 		).toBeVisible();
// 		await expect(page.getByRole('link', { name: 'Edit' })).toHaveCount(0);
// 		await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
// 	});

// 	test('guest POST to create/delete action is rejected by the server', async ({
// 		request
// 	}) => {
// 		const recipe = await seedRecipe({
// 			title: `Protected Pancakes ${Date.now()}`
// 		});

// 		const response = await request.post(`/${recipe.id}?/delete`);
// 		expect([401, 403, 302, 303]).toContain(response.status());
// 	});
// });
