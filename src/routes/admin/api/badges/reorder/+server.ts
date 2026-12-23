import { json } from '@sveltejs/kit';
import { reorderBadges } from '#lib/server/badges.ts';
import { readIds } from '#lib/server/http.ts';

export async function POST({ request }) {
	await reorderBadges(await readIds(request));
	return json({ ok: true });
}
