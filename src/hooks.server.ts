import type { Handle } from '@sveltejs/kit/hooks';
import { getSettings } from '#lib/server/settings.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const isAdmin = event.url.pathname.startsWith('/admin');
	const settings = await getSettings();

	// Visitors pick light or dark with the toggle; otherwise the default mode
	// from Settings applies ("system" follows the device).
	const saved = event.cookies.get(isAdmin ? 'admin_theme' : 'theme');
	const mode = saved === 'light' || saved === 'dark' ? saved : settings.theme.defaultMode;
	let attrs = mode === 'light' || mode === 'dark' ? `data-theme="${mode}"` : '';
	if (!isAdmin && settings.theme.accent !== 'amber') attrs += ` data-accent="${settings.theme.accent}"`;

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%theme.attrs%', attrs)
	});
};
