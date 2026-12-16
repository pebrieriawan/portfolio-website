import { error } from '@sveltejs/kit';

/** Reads a list of numeric ids from a JSON body like { "ids": [3, 1, 2] }. */
export async function readIds(request: Request): Promise<number[]> {
	const body = await request.json().catch(() => null);
	const ids = (body as { ids?: unknown } | null)?.ids;
	if (!Array.isArray(ids) || !ids.every((n) => Number.isInteger(n))) error(400, 'Send a list of ids.');
	return ids as number[];
}

export function readId(value: string): number {
	const id = Number(value);
	if (!Number.isInteger(id) || id <= 0) error(404, 'Not found');
	return id;
}
