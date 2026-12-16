import { deserialize } from '$app/forms';
import { invalidateAll } from '$app/navigation';

/** Posts a FormData to a page action from code (e.g. a file picked outside a form). */
export async function postAction(action: string, body: FormData = new FormData()) {
	const res = await fetch(action, {
		method: 'POST',
		body,
		headers: { 'x-sveltekit-action': 'true' }
	});
	const result = deserialize(await res.text());
	if (result.type === 'success') await invalidateAll();
	if (result.type === 'redirect') location.href = result.location;
	const message =
		result.type === 'failure'
			? String((result.data as { message?: string } | undefined)?.message ?? 'Something went wrong. Try again.')
			: result.type === 'error'
				? 'Something went wrong. Try again.'
				: null;
	return { ok: result.type === 'success', message, data: result.type === 'success' ? result.data : undefined };
}

/** Sends JSON to an admin API route and returns the parsed reply. */
export async function api<T = unknown>(url: string, method: string, body?: unknown): Promise<{ ok: boolean; data: T; message: string }> {
	const res = await fetch(url, {
		method,
		headers: body === undefined ? undefined : { 'content-type': 'application/json' },
		body: body === undefined ? undefined : JSON.stringify(body)
	});
	let data: unknown = null;
	try {
		data = await res.json();
	} catch {
		// empty reply
	}
	const message = res.ok ? '' : String((data as { message?: string } | null)?.message ?? 'Something went wrong. Try again.');
	if (res.status === 401) location.href = '/admin/login';
	return { ok: res.ok, data: data as T, message };
}
