import { error } from '@sveltejs/kit';
import { getFile } from '#lib/server/files.ts';

export async function GET({ params }) {
	const file = await getFile(params.id);
	if (!file) error(404, 'File not found');
	const headers: Record<string, string> = {
		'content-type': file.mime,
		'content-length': String(file.size),
		// Files never change (a new upload gets a new id).
		'cache-control': 'public, max-age=31536000, immutable',
		'x-content-type-options': 'nosniff'
	};
	// Uploaded SVGs can hold scripts: never let them run.
	if (file.mime === 'image/svg+xml') {
		headers['content-security-policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
	}
	return new Response(file.data, { headers });
}
