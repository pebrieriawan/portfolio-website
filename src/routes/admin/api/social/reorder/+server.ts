import { json } from '@sveltejs/kit';
import { reorderSocialLinks } from '#lib/server/social.ts';
import { readIds } from '#lib/server/http.ts';

export async function POST({ request }) {
	await reorderSocialLinks(await readIds(request));
	return json({ ok: true });
}
