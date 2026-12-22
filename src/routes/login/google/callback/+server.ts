import { error, redirect, type RequestHandler } from '@sveltejs/kit';
import {
	GOOGLE_OAUTH_CLIENT_ID,
	GOOGLE_OAUTH_CLIENT_SECRET
} from '$env/static/private';
import { loginWithGoogle } from '$lib/server/auth/user';
import {
	createAuthSession,
	setAuthSessionCookie
} from '$lib/server/auth/session';

// Decode JWT payload from Google's token endpoint response
function decodeGoogleIdToken(idToken: string): {
	sub: string;
	email: string;
	email_verified: boolean;
} {
	const payloadBase64Url = idToken.split('.')[1];
	const json = new TextDecoder().decode(
		Uint8Array.fromBase64(payloadBase64Url, { alphabet: 'base64url' })
	);
	return JSON.parse(json);
}

export const GET: RequestHandler = async (event) => {
	const code = event.url.searchParams.get('code');
	const state = event.url.searchParams.get('state');
	const storedVerifier =
		event.cookies.get('google_oauth_code_verifier') ?? null;
	const storedState = event.cookies.get('google_oauth_state') ?? null;

	event.cookies.delete('google_oauth_code_verifier', {
		path: '/login/google'
	});
	event.cookies.delete('google_oauth_state', { path: '/login/google' });

	if (
		!code ||
		!state ||
		!storedVerifier ||
		!storedState ||
		state !== storedState
	) {
		error(400, 'Invalid OAuth request');
	}

	const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			Accept: 'application/json'
		},
		body: new URLSearchParams({
			grant_type: 'authorization_code',
			code,
			redirect_uri: `${event.url.origin}/login/google/callback`,
			code_verifier: storedVerifier,
			client_id: GOOGLE_OAUTH_CLIENT_ID,
			client_secret: GOOGLE_OAUTH_CLIENT_SECRET
		})
	});

	if (!tokenRes.ok) {
		error(400, 'Failed to exchange authorization code');
	}

	const tokens = await tokenRes.json();
	const claims = decodeGoogleIdToken(tokens.id_token);

	const user = await loginWithGoogle(
		claims.sub,
		claims.email,
		claims.email_verified
	);
	if (!user) {
		error(403, 'Your Google account is not on the allowlist.');
	}

	const { authSession, authSessionToken } = await createAuthSession(user.id);
	setAuthSessionCookie(
		event,
		authSessionToken,
		authSession.tokenLastVerifiedAt
	);

	redirect(302, '/');
};
