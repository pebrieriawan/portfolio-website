import { json, redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { getSettings } from '#lib/server/settings.ts';
import { validateSession } from '#lib/server/auth.ts';
import { accentStyle } from '#lib/accent.ts';
import { faviconVersion } from '#lib/server/favicon.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;
	const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
	const secure = event.url.protocol === 'https:';

	event.locals.admin = isAdmin ? await validateSession(event.cookies, secure) : false;

	// Everything under /admin needs a session, except the sign-in page.
	if (isAdmin && !event.locals.admin && pathname !== '/admin/login') {
		if (pathname.startsWith('/admin/api/')) return json({ message: 'Sign in again.' }, { status: 401 });
		redirect(303, '/admin/login');
	}

	const settings = await getSettings();

	// Visitors pick light or dark with the toggle; otherwise the default mode
	// from Settings applies ("system" follows the device).
	const saved = event.cookies.get(isAdmin ? 'admin_theme' : 'theme');
	const mode = saved === 'light' || saved === 'dark' ? saved : settings.theme.defaultMode;
	let attrs = mode === 'light' || mode === 'dark' ? `data-theme="${mode}"` : '';
	// The accent color applies to the website and the admin alike.
	if (settings.theme.accent !== 'amber') attrs += ` data-accent="${settings.theme.accent}"`;
	// A custom accent brings its own colors, worked out from the one HEX value.
	if (settings.theme.accent === 'custom') attrs += ` style="${accentStyle(settings.theme.customAccent)}"`;

	const icon = faviconVersion(settings.theme);
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%theme.attrs%', attrs).replace('%favicon.v%', icon)
	});

	response.headers.set('x-frame-options', 'DENY');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	if (isAdmin) {
		response.headers.set('cache-control', 'no-store');
		response.headers.set('x-robots-tag', 'noindex');
	}
	return response;
};
