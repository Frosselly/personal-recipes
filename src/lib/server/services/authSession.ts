import type { AuthSessionModel } from '$lib/schemas/models';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { authSession, users } from '../db/schema';

export async function addAuthSessionToDatabase(
	authSessionRow: AuthSessionModel
) {
	await db.insert(authSession).values(authSessionRow);
}

export async function getAuthSessionFromDatabase(
	authSessionId: AuthSessionModel['id']
) {
	const session = await db.query.authSession.findFirst({
		where: {
			id: authSessionId
		}
	});
	if (!session) {
		return null;
	}
	return session;
}

export async function updateAuthSessionInDatabase(
	authSessionRow: AuthSessionModel
) {
	await db.update(authSession).set(authSessionRow);
}

export async function deleteAuthSessionFromDatabase(
	authSessionId: AuthSessionModel['id']
) {
	await db.delete(authSession).where(eq(authSession.id, authSessionId));
}
