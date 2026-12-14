import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ cookies }) => {
	console.log('layout load');
	const username = cookies.get('username');
	console.log('layout user:', username);

	return { username };
};
