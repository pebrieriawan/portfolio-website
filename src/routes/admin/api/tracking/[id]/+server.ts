import { json } from '@sveltejs/kit';
import { removeShortLink } from '#lib/server/shortlinks.ts';
import { readId } from '#lib/server/http.ts';

export async function DELETE({ params }) {
	await removeShortLink(readId(params.id));
	return json({ ok: true });
}
