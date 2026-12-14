import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

const TEST_DATABASE_URL = process.env.DATABASE_URL ?? 'file:test.db';
process.env.DATABASE_URL = TEST_DATABASE_URL;

export default defineConfig({
	testDir: 'test/e2e',
	testMatch: '**/*.e2e.ts',
	workers: 1, // SQLite file + shared state: keep serial for now
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
	webServer: {
		command: 'pnpm db:migrate && pnpm build && pnpm preview',
		port: 4173,
		reuseExistingServer: !process.env.CI,
		env: { DATABASE_URL: TEST_DATABASE_URL }
	},
	projects: [
		{ name: 'setup', testMatch: /auth\.setup\.ts/ },
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'], storageState: '.auth/owner.json' },
			dependencies: ['setup']
		},
		{
			name: 'mobile',
			use: { ...devices['Pixel 7'], storageState: '.auth/owner.json' },
			dependencies: ['setup']
		} // N-04
	]
});
