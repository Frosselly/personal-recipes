import test, { expect } from '@playwright/test';
import { seedRecipes } from './helpers/db';

const mainRecipePage = '/';

test.describe('Does header with links exist', () => {
	// test('should have link to all recipes', async ({ page }) => {
	// 	await page.goto(mainRecipePage);
	// 	await expect(
	// 		page.getByRole('link', {
	// 			name: 'All recipes'
	// 		})
	// 	).toBeVisible();
	// });
	test('should have add recipe button', async ({ page }) => {
		await page.goto(mainRecipePage);
		await expect(page.getByRole('link', { name: 'New recipe' })).toBeVisible();
	});
});

test.describe('Does search exist', () => {
	test.beforeAll(async () => {
		seedRecipes();
	});
	test('should have search input', async ({ page }) => {
		await page.goto(mainRecipePage);
		await expect(page.getByPlaceholder('Search your recipes...')).toBeVisible();
	});
	test('should have filters', async ({ page }) => {
		await page.goto(mainRecipePage);
		const filtersBtn = await page.getByRole('button', {
			name: 'Filters '
		});
		expect(filtersBtn).toBeVisible();
		await filtersBtn.click();
		//category filter
		const categoryGroup = page.getByRole('group', {
			name: 'Select categories'
		});
		await expect(categoryGroup).toBeVisible();

		const categoryButtons = categoryGroup.getByRole('button');
		await expect(categoryButtons.first()).toBeVisible();
	});
});

test.describe('Does recipe list exist', () => {});

test.describe('Does pagination exist', () => {});
