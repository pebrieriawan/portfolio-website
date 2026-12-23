import type { Handle } from '@sveltejs/kit/hooks';
import { getSettings } from '#lib/server/settings.ts';
import { accentStyle } from '#lib/accent.ts';
import { faviconVersion } from '#lib/server/favicon.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const settings = await getSettings();

	// What the visitor picked, or else the default mode from Settings. "system" sets nothing,
	// so the device decides.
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
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	return compress(event.request, response);
};

/** Pages are sent compressed, about a third of the size. Scripts and styles already are. */
function compress(request: Request, response: Response) {
	const type = response.headers.get('content-type') ?? '';
	if (!response.body || !/^(text\/html|application\/json)/.test(type) || response.headers.has('content-encoding')) return response;
	response.headers.append('vary', 'accept-encoding');
	if (!/\bgzip\b(?!;q=0(\.0*)?(,|$))/.test(request.headers.get('accept-encoding') ?? '')) return response;
	const headers = new Headers(response.headers);
	headers.set('content-encoding', 'gzip');
	headers.delete('content-length');
	return new Response(response.body.pipeThrough(new CompressionStream('gzip')), { status: response.status, headers });
}
