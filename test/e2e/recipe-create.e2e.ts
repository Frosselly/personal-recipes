import { test, expect } from '@playwright/test';

test.describe('recipe creation (F-01)', () => {
	test('owner can create a recipe and see it on the main page', async ({
		page
	}) => {
		const title = `Pancakes ${Date.now()}`; // unique per run

		await page.goto('/manage');
		await page.getByRole('textbox', { name: 'Title' }).fill(title);
		await page.getByLabel('Description').fill('Fluffy weekend pancakes');
		await page.getByLabel('Ingredient').first().fill('Flour');
		await page.getByLabel('Unit').first().fill('g');
		await page
			.getByRole('region', { name: 'Step' })
			.getByRole('paragraph')
			.first()
			.fill('Mix everything');
		await page.getByRole('button', { name: 'Add recipe' }).click();

		await expect(page.getByText('Recipe created')).toBeVisible();

		await page.goto('/');
		await expect(page.getByRole('heading', { name: title })).toBeVisible();
	});

	test('rejects an empty form with field errors', async ({ page }) => {
		await page.goto('/manage');
		await page.getByRole('button', { name: 'Add recipe' }).click();
		await expect(
			page.getByText(/required|cannot be empty/i).first()
		).toBeVisible();
		await expect(page).toHaveURL(/manage/);
	});
});
