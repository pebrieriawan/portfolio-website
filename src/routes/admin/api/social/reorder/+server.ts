import { json } from '@sveltejs/kit';
import { reorderSocialLinks } from '#lib/server/social.ts';
import { readIds } from '#lib/server/http.ts';

/** Saves the order: { "ids": [3, 1, 2] }. */
export async function POST({ request }) {
	await reorderSocialLinks(await readIds(request));
	return json({ ok: true });
}
