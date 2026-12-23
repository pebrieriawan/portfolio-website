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
	const { site } = await getSettings();
	return { logoText: site.logoText, ready: (await getAdmin()) !== null };
}

export const actions = {
	default: async ({ request, cookies, getClientAddress, url }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim().toLowerCase();
		const password = String(form.get('password') ?? '');
		const ip = clientIp(getClientAddress);

		if (isRateLimited(ip)) {
			return fail(429, { email, errors: { password: 'Too many tries. Wait a few minutes and try again.' } });
		}
		const errors: { email?: string; password?: string } = {};
		if (!email) errors.email = 'Enter your email.';
		// As loose as the browser's own check, so an address like admin@localhost still signs in.
		else if (!/^[^\s@]+@[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
		if (!password) errors.password = 'Enter your password.';
		if (Object.keys(errors).length) return fail(400, { email, errors });

		const admin = await getAdmin();
		const ok = admin !== null && admin.email === email && (await verifyPassword(password, admin.passwordHash));
		if (!ok) {
			recordFailure(ip);
			return fail(400, { email, errors: { password: 'Email or password is wrong. Try again.' } });
		}

		clearFailures(ip);
		await createSession(cookies, url.protocol === 'https:');
		redirect(303, '/admin');
	}
};
