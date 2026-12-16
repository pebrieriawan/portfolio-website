import { fail, redirect } from '@sveltejs/kit';
import {
	clearFailures,
	createSession,
	getAdmin,
	isRateLimited,
	recordFailure,
	verifyPassword
} from '#lib/server/auth.ts';
import { getSettings } from '#lib/server/settings.ts';
import { clientIp } from '#lib/server/http.ts';

export async function load({ locals }) {
	if (locals.admin) redirect(303, '/admin');
	const { profile } = await getSettings();
	return { shortName: profile.shortName, ready: (await getAdmin()) !== null };
}

export const actions = {
	default: async ({ request, cookies, getClientAddress, url }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim().toLowerCase();
		const password = String(form.get('password') ?? '');
		const ip = clientIp(getClientAddress);

		if (isRateLimited(ip)) {
			return fail(429, { email, message: 'Too many tries. Wait a few minutes and try again.' });
		}
		if (!email || !password) {
			return fail(400, { email, message: 'Enter your email and password.' });
		}

		const admin = await getAdmin();
		const ok = admin !== null && admin.email === email && (await verifyPassword(password, admin.passwordHash));
		if (!ok) {
			recordFailure(ip);
			return fail(400, { email, message: 'Email or password is wrong. Try again.' });
		}

		clearFailures(ip);
		await createSession(cookies, url.protocol === 'https:');
		redirect(303, '/admin');
	}
};
