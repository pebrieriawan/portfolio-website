import { redirect } from '@sveltejs/kit';
import { getSettings } from '#lib/server/settings.ts';
import { getFile } from '#lib/server/files.ts';

/** Anyone can download the CV. The button on the home page counts it, see api/click. */
export async function GET() {
	const { profile } = await getSettings();
	const file = profile.cvFileId ? await getFile(profile.cvFileId) : null;
	// No CV right now, for example from an old link: the home page is the best place left.
	if (!file) redirect(302, '/');
	const name = file.name.replace(/[^\w.\- ]/g, '_');
	// The second name keeps letters like é. Older programs use the first.
	const full = encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
	return new Response(file.data, {
		headers: {
			'content-type': file.mime,
			'content-length': String(file.size),
			'content-disposition': `attachment; filename="${name}"; filename*=UTF-8''${full}`,
			'cache-control': 'no-store',
			'x-content-type-options': 'nosniff'
		}
	});
}
