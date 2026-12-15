import test, { expect } from '@playwright/test';
import { seedRecipe } from './helpers/db';

test.describe('Recipe edit and deletion (F-12)', () => {
	test('owner can edit a recipe', async ({ page }) => {
		const recipe = await seedRecipe({
			title: `Editable Pancakes ${Date.now()}`
		});
		const updatedTitle = `${recipe.title} Updated`;

		await page.goto('/');
		await page.locator(`a[href="/${recipe.id}"]`).click();

		await expect(page).toHaveURL(`/${recipe.id}`);
		await page.getByRole('link', { name: 'Edit' }).click();

		const titleInput = page.getByRole('textbox', { name: 'Title' });
		await titleInput.fill(updatedTitle);
		await page.getByRole('button', { name: /save|update/i }).click();

		await expect(page).toHaveURL(`/${recipe.id}`);
		await expect(
			page.getByRole('heading', { name: updatedTitle })
		).toBeVisible();
	});

	test('owner can delete a recipe', async ({ page }) => {
		const recipe = await seedRecipe({
			title: `Deletable Pancakes ${Date.now()}`
		});

		await page.goto('/');
		await page.locator(`a[href="/${recipe.id}"]`).click();

		await expect(page).toHaveURL(`/${recipe.id}`);

		// page.once('dialog', (dialog) => dialog.accept());
		await page.getByRole('button', { name: 'Delete' }).click();

		await expect(page).toHaveURL('/');
		await expect(page.locator(`a[href="/${recipe.id}"]`)).toHaveCount(0);
	});
});
