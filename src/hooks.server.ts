import type { Handle } from '@sveltejs/kit/hooks';
import { getSettings } from '#lib/server/settings.ts';
import { accentStyle } from '#lib/accent.ts';
import { faviconVersion } from '#lib/server/favicon.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const settings = await getSettings();

	// Visitors pick light or dark with the toggle; otherwise the default mode
	// from Settings applies ("system" follows the device).
	const saved = event.cookies.get('theme');
	const mode = saved === 'light' || saved === 'dark' ? saved : settings.theme.defaultMode;
	let attrs = mode === 'light' || mode === 'dark' ? `data-theme="${mode}"` : '';
	if (settings.theme.accent !== 'amber') attrs += ` data-accent="${settings.theme.accent}"`;
	// A custom accent brings its own colors, worked out from the one HEX value.
	if (settings.theme.accent === 'custom') attrs += ` style="${accentStyle(settings.theme.customAccent)}"`;

	const icon = faviconVersion(settings.theme);
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%theme.attrs%', attrs).replace('%favicon.v%', icon)
	});

	response.headers.set('x-frame-options', 'DENY');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	return response;
};
