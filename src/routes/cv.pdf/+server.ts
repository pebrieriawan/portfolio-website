import { error } from '@sveltejs/kit';
import { getSettings } from '#lib/server/settings.ts';
import { getFile } from '#lib/server/files.ts';

export async function GET() {
	const { profile } = await getSettings();
	const file = profile.cvFileId ? await getFile(profile.cvFileId) : null;
	if (!file) error(404, 'No CV uploaded yet');
	const name = file.name.replace(/[^\w.\- ]/g, '_');
	return new Response(file.data, {
		headers: {
			'content-type': file.mime,
			'content-length': String(file.size),
			'content-disposition': `attachment; filename="${name}"`,
			'cache-control': 'no-store',
			'x-content-type-options': 'nosniff'
		}
	});
}
