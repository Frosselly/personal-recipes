import type {
	AuthSessionAndAuthSessionTokenModel,
	AuthSessionModel
} from '$lib/schemas/models';
import type { RequestEvent } from '@sveltejs/kit';
import {
	addAuthSessionToDatabase,
	deleteAuthSessionFromDatabase,
	getAuthSessionFromDatabase,
	updateAuthSessionInDatabase
} from '../services/authSession';

export const AUTH_SESSION_COOKIE_NAME = 'auth_session';
const authSessionExpiresInSeconds = 60 * 60 * 24 * 10; // 10 days

export async function createAuthSession(
	userId: string
): Promise<AuthSessionAndAuthSessionTokenModel> {
	const now = new Date();
	const id = generateRandomId();

	//generate 32 random bytes
	const secret = new Uint8Array(32);
	crypto.getRandomValues(secret);

	const secretHashBuffer = await crypto.subtle.digest('SHA-256', secret);
	const secretHash = new Uint8Array(secretHashBuffer);

	const token = id + '.' + secret.toBase64();
	const authSession: AuthSessionModel = {
		id,
		userId,
		secretHash,
		createdAt: now,
		tokenLastVerifiedAt: now
	};

	await addAuthSessionToDatabase(authSession);

	const authSessionAndAuthSessionToken: AuthSessionAndAuthSessionTokenModel = {
		authSession,
		authSessionToken: token
	};

	return authSessionAndAuthSessionToken;
}

export async function validateAuthSessionToken(
	authSessionToken: string
): Promise<AuthSessionModel | null> {
	const now = new Date();

	const tokenParts = authSessionToken.split('.');

	if (tokenParts.length !== 2) {
		return null;
	}

	const authSessionId = tokenParts[0];
	const encodedAuthSessionSecret = tokenParts[1];
	let authSessionSecret: Uint8Array<ArrayBuffer>;

	try {
		authSessionSecret = Uint8Array.fromBase64(encodedAuthSessionSecret);
	} catch {
		return null;
	}

	const authSession = await getAuthSessionFromDatabase(authSessionId);

	if (authSession === null) {
		return null;
	}

	if (
		now.getTime() - authSession.tokenLastVerifiedAt.getTime() >=
		authSessionExpiresInSeconds * 1000
	) {
		return null;
	}

	const authSessionSecretHashBuffer = await crypto.subtle.digest(
		'SHA-256',
		authSessionSecret
	);
	const authSessionSecretHash = new Uint8Array(authSessionSecretHashBuffer);

	const secretCorrect = constantTimeEqual(
		authSessionSecretHash,
		authSession.secretHash
	);

	if (!secretCorrect) {
		return null;
	}

	if (
		now.getTime() - authSession.tokenLastVerifiedAt.getTime() >=
		60 * 60 * 1000
	) {
		authSession.tokenLastVerifiedAt = now;

		await updateAuthSessionInDatabase(authSession);
	}
	return authSession;
}

export function setAuthSessionCookie(
	event: RequestEvent,
	token: string,
	tokenLastVerifiedAt: Date
): void {
	event.cookies.set(AUTH_SESSION_COOKIE_NAME, token, {
		httpOnly: true,
		sameSite: 'lax',
		expires: new Date(
			tokenLastVerifiedAt.getTime() + authSessionExpiresInSeconds * 1000
		),
		path: '/'
	});
}

export function deleteAuthSessionCookie(event: RequestEvent): void {
	event.cookies.delete(AUTH_SESSION_COOKIE_NAME, {
		path: '/'
	});
}

export async function invalidateAuthSession(sessionId: string): Promise<void> {
	await deleteAuthSessionFromDatabase(sessionId);
}

//NOTE: could be replaced with crypto.randomUUID() if readability is unnecessary
function generateRandomId(): string {
	const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
	const bytes = new Uint8Array(16);
	crypto.getRandomValues(bytes);

	let id = '';
	for (let i = 0; i < bytes.length; i++) {
		id += alphabet[bytes[i] >> 3];
	}
	return id;
}

// NOTE: could be replaced by crypto.timingSafeEqual(a, b) or crypto.subtle.timingSafeEqual(a, b)
// since regular check fails on first mismatch an attacker could guess by timing where it fails
// by checking every byte and then returning if any mismatched it circumvents it
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
	if (a.byteLength !== b.byteLength) {
		return false;
	}
	let c = 0;
	// preform XOR on a and b if match its a 0
	// save with OR so if even once it does not match it stays 1
	for (let i = 0; i < a.byteLength; i++) {
		c |= a[i] ^ b[i];
	}
	return c === 0;
}
