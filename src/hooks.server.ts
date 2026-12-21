import type { Handle, HandleServerError } from '@sveltejs/kit';
import {
	AUTH_SESSION_COOKIE_NAME,
	deleteAuthSessionCookie,
	setAuthSessionCookie,
	validateAuthSessionToken
} from '$lib/server/auth/session';
import { getUserById } from '$lib/server/auth/user';

export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(AUTH_SESSION_COOKIE_NAME) ?? null;

	if (token === null) {
		event.locals.user = null;
		event.locals.session = null;
		return resolve(event);
	}

	const session = await validateAuthSessionToken(token);
	if (session === null) {
		deleteAuthSessionCookie(event);
		event.locals.user = null;
		event.locals.session = null;
		return resolve(event);
	}

	const user = await getUserById(session.userId);
	if (user === null) {
		deleteAuthSessionCookie(event);
		event.locals.user = null;
		event.locals.session = null;
		return resolve(event);
	}

	// Keep the browser cookie expiration in sync with your 10-day sliding window
	setAuthSessionCookie(event, token, session.tokenLastVerifiedAt);

	event.locals.session = session;
	event.locals.user = user;

	return resolve(event);
};

// class NotFound extends Error {}

export const handleError: HandleServerError = ({ error }) => {
	const errorId = crypto.randomUUID();
	console.error(errorId, error);
	return { message: 'Something went wrong', errorId };
};
