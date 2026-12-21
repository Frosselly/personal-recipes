import { eq } from 'drizzle-orm';
import { db } from '../db';
import { users } from '../db/schema';
import type { UserModel } from '$lib/schemas/models';

export async function loginWithGoogle(
	googleId: string,
	email: string,
	emailVerified: boolean
) {
	if (!emailVerified) return null;

	const normalizedEmail = email.toLowerCase().trim();

	const existingByGoogleId = await db.query.users.findFirst({
		where: { googleId: { eq: googleId } }
	});
	if (existingByGoogleId) return existingByGoogleId;

	// check allowlist
	const allowedUser = await db.query.users.findFirst({
		where: { email: { eq: normalizedEmail } }
	});
	if (!allowedUser) return null; // Not on the allowlist -> deny login

	const [updatedUser] = await db
		.update(users)
		.set({ googleId })
		.where(eq(users.id, allowedUser.id))
		.returning();

	return updatedUser ?? null;
}

export async function getUserById(userId: string): Promise<UserModel | null> {
	const user = await db.query.users.findFirst({
		where: { id: { eq: userId } }
	});
	return user ?? null;
}
