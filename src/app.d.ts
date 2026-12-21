// See https://svelte.dev/docs/kit/types#app.d.ts

import type { AuthSessionModel, UserModel } from '$lib/schemas/models';

// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			user: UserModel | null;
			session: AuthSessionModel | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
