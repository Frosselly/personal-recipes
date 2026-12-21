import { redirect, type RequestHandler } from '@sveltejs/kit';
import { GOOGLE_OAUTH_CLIENT_ID } from '$env/static/private';

export const GET: RequestHandler = async (event) => {
	// PKCE code_verifier & code_challenge
	const codeVerifierSource = new Uint8Array(32);
	crypto.getRandomValues(codeVerifierSource);
	const codeVerifier = codeVerifierSource.toHex();

	const codeVerifierBytes = new TextEncoder().encode(codeVerifier);
	const codeChallengeBuffer = await crypto.subtle.digest(
		'SHA-256',
		codeVerifierBytes
	);
	const codeChallenge = new Uint8Array(codeChallengeBuffer).toBase64({
		alphabet: 'base64url',
		omitPadding: true
	});

	// state for CSRF protection
	const stateSource = new Uint8Array(32);
	crypto.getRandomValues(stateSource);
	const state = stateSource.toHex();

	const authorizationURL = new URL(
		'https://accounts.google.com/o/oauth2/v2/auth'
	);
	authorizationURL.searchParams.set('response_type', 'code');
	authorizationURL.searchParams.set('client_id', GOOGLE_OAUTH_CLIENT_ID);
	authorizationURL.searchParams.set(
		'redirect_uri',
		`${event.url.origin}/connect/google/callback`
	);
	authorizationURL.searchParams.set('code_challenge', codeChallenge);
	authorizationURL.searchParams.set('code_challenge_method', 'S256');
	authorizationURL.searchParams.set('scope', 'openid email');
	authorizationURL.searchParams.set('state', state);

	const cookieOptions = {
		path: '/connect/google',
		httpOnly: true,
		sameSite: 'lax' as const,
		maxAge: 600
	};
	event.cookies.set('google_oauth_code_verifier', codeVerifier, cookieOptions);
	event.cookies.set('google_oauth_state', state, cookieOptions);

	// redirect to Google
	redirect(302, authorizationURL.toString());
};
