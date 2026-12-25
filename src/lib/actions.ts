import { deserialize, type ActionResult } from '$app/forms';
import { invalidateAll } from '$app/navigation';

const FAILED = 'Something went wrong. Try again.';
const SIGNED_OUT = "You're signed out. Sign in again in another tab, then try again.";

/** The session ended, so the server answered with the sign-in page. */
export function signedOut(result: ActionResult) {
	return result.type === 'redirect' && new URL(result.location, location.href).pathname === '/admin/login';
}

/** Why a form wasn't saved. The page stays open, so nothing you typed is lost. */
export function problem(result: ActionResult): string {
	return signedOut(result) ? SIGNED_OUT : FAILED;
}

/** Posts a FormData to a page action from code (e.g. a file picked outside a form). */
export async function postAction(action: string, body: FormData = new FormData()) {
	const res = await fetch(action, {
		method: 'POST',
		body,
		headers: { 'x-sveltekit-action': 'true' }
	});
	const result = deserialize(await res.text());
	if (result.type === 'success') await invalidateAll();
	const message =
		result.type === 'failure'
			? String((result.data as { message?: string } | undefined)?.message ?? FAILED)
			: result.type === 'success'
				? null
				: problem(result);
	return { ok: result.type === 'success', message, data: result.type === 'success' ? result.data : undefined };
}

/** Sends JSON (or a file, as FormData) to an admin API route and returns the parsed reply. */
export async function api<T = unknown>(
	url: string,
	method: string,
	body?: unknown
): Promise<{ ok: boolean; status: number; data: T; message: string }> {
	const isForm = body instanceof FormData;
	const res = await fetch(url, {
		method,
		headers: body === undefined || isForm ? undefined : { 'content-type': 'application/json' },
		body: body === undefined ? undefined : isForm ? body : JSON.stringify(body)
	});
	let data: unknown = null;
	try {
		data = await res.json();
	} catch {
		// empty reply
	}
	const reply = String((data as { message?: string } | null)?.message ?? FAILED);
	const message = res.ok ? '' : res.status === 401 ? SIGNED_OUT : reply;
	return { ok: res.ok, status: res.status, data: data as T, message };
}
