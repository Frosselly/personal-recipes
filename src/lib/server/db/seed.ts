import { env } from '$env/dynamic/private';
import { db } from './index';
import { users } from './schema';

export async function syncAllowedUsers() {
	const raw = env.ALLOWED_USERS;
	if (!raw) return;

	const parsed = raw
		.split(',')
		.map((entry) => entry.trim())
		.filter(Boolean)
		.map((entry) => {
			const [emailPart, rolePart] = entry.split(':');
			const email = emailPart.toLowerCase().trim();
			const role =
				rolePart?.trim() === 'admin' ? ('admin' as const) : ('user' as const);
			const username = email.split('@')[0];

			return { email, username, role };
		});

	if (parsed.length === 0) return;

	await db
		.insert(users)
		.values(parsed)
		.onConflictDoNothing({ target: users.email });
}
