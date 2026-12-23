import { json } from '@sveltejs/kit';
import { saveFile } from '#lib/server/files.ts';
import { readUpload } from '#lib/server/uploads.ts';

/** Stores a project icon (PNG, SVG, JPG or WebP) and returns its reference. */
export async function POST({ request }) {
	const upload = await readUpload(await request.formData(), 'file', {
		types: ['image/png', 'image/svg+xml', 'image/jpeg', 'image/webp'],
		maxBytes: 512 * 1024,
		label: 'icon'
	});
	if (upload.error) return json({ message: upload.error.data.message }, { status: 400 });
	const id = await saveFile(upload.file);
	return json({ id, icon: `file:${id}` });
}
