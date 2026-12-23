import { redirect } from '@sveltejs/kit';
import { endSession } from '#lib/server/auth.ts';

export async function POST({ cookies }) {
	await endSession(cookies);
	redirect(303, '/admin/login');
}
