import { error } from '@sveltejs/kit';
import { getSettings } from '#lib/server/settings.ts';
import { getFile } from '#lib/server/files.ts';
import { bump } from '#lib/server/stats.ts';
import { isVisitor } from '#lib/server/http.ts';

/** Anyone can download the CV. Only visitors are counted, the same way as on the home page. */
export async function GET({ request, cookies }) {
	const { profile } = await getSettings();
	const file = profile.cvFileId ? await getFile(profile.cvFileId) : null;
	if (!file) error(404, 'No CV uploaded yet');
	if (isVisitor({ request, cookies })) await bump('cv_downloads');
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
