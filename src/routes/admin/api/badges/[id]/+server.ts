import { json } from '@sveltejs/kit';
import { removeBadge } from '#lib/server/badges.ts';
import { readId } from '#lib/server/http.ts';

export async function DELETE({ params }) {
	await removeBadge(readId(params.id));
	return json({ ok: true });
}
