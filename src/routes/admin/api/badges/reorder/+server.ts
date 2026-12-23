import { json } from '@sveltejs/kit';
import { reorderBadges } from '#lib/server/badges.ts';
import { readIds } from '#lib/server/http.ts';

/** Saves the order: { "ids": [3, 1, 2] }. */
export async function POST({ request }) {
	await reorderBadges(await readIds(request));
	return json({ ok: true });
}
