//code is from "pilcrowonpaper/arctic"

import {
	GOOGLE_OAUTH_CLIENT_ID,
	GOOGLE_OAUTH_CLIENT_SECRET
} from '$env/static/private';

export async function refreshToken(refreshToken: string): Promise<{
	accessToken: string;
	expiresIn: number;
	refreshToken: string | null;
}> {
	const body = new URLSearchParams({
		grant_type: 'refresh_token',
		refresh_token: refreshToken,
		client_id: GOOGLE_OAUTH_CLIENT_ID,
		client_secret: GOOGLE_OAUTH_CLIENT_SECRET
	});

	const res = await fetch('https://oauth2.googleapis.com/token', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			Accept: 'application/json'
		},
		body
	});

	const data = await res.json();
	if (!res.ok) {
		throw new Error(
			`Failed to refresh access token: ${data.error ?? res.status}`
		);
	}

	return {
		accessToken: data.access_token,
		expiresIn: data.expires_in,
		refreshToken: data.refresh_token ?? null
	};
}

export async function revokeToken(token: string): Promise<void> {
	const body = new URLSearchParams({ token });

	const res = await fetch('https://oauth2.googleapis.com/revoke', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			Accept: 'application/json'
		},
		body
	});

	if (!res.ok) {
		const data = await res.json().catch(() => ({}));
		if (data.error === 'invalid_token') return;
		throw new Error(`Failed to revoke token: ${data.error ?? res.status}`);
	}
}
