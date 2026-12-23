import { error } from '@sveltejs/kit';
import { getFile } from '#lib/server/files.ts';

/** An uploaded photo or icon. */
export async function GET({ params }) {
	const file = await getFile(params.id);
	if (!file) error(404, 'File not found');
	const headers: Record<string, string> = {
		'content-type': file.mime,
		'content-length': String(file.size),
		// A new upload gets a new id, so a file never changes.
		'cache-control': 'public, max-age=31536000, immutable',
		'x-content-type-options': 'nosniff'
	};
	// An uploaded SVG can hold scripts. The sandbox keeps them from running.
	if (file.mime === 'image/svg+xml') {
		headers['content-security-policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
	}
	return new Response(file.data, { headers });
}
