import { json } from '@sveltejs/kit';
import { reorderProjects } from '#lib/server/projects.ts';
import { readIds } from '#lib/server/http.ts';

export async function POST({ request }) {
	await reorderProjects(await readIds(request));
	return json({ ok: true });
}
