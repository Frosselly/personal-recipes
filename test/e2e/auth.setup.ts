import { test as setup, expect } from '@playwright/test';
import { seedOwner, OWNER } from './helpers/db';

const authFile = '.auth/owner.json';

setup('authenticate as owner', async ({ page }) => {
	await seedOwner();

	await page.goto('/');
	await page.getByRole('textbox', { name: 'Username' }).fill(OWNER.username);
	await page.getByRole('button', { name: 'Login' }).click();

	// wait for something that only a logged-in user sees
	await expect(page.getByText(`User: ${OWNER.username}`)).toBeVisible();

	await page.context().storageState({ path: authFile });
});
