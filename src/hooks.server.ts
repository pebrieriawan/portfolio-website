import type { Handle } from '@sveltejs/kit/hooks';

// Replaced by the full hook (auth, settings) in later parts.
export const handle: Handle = async ({ event, resolve }) => {
	const theme = event.cookies.get('theme');
	const attrs = theme === 'dark' || theme === 'light' ? `data-theme="${theme}"` : '';
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%theme.attrs%', attrs)
	});
};
