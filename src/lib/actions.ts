import { deserialize, type ActionResult } from '$app/forms';
import { invalidateAll } from '$app/navigation';

const FAILED = 'Something went wrong. Try again.';
const OFFLINE = 'Connection lost. Check your internet and try again.';
const SIGNED_OUT = "You're signed out. Sign in again in another tab, then try again.";

/** The session ended, so the server answered with the sign-in page. */
export function signedOut(result: ActionResult) {
	return result.type === 'redirect' && new URL(result.location, location.href).pathname === '/admin/login';
}

/** Why a form wasn't saved. The page stays open, so nothing you typed is lost. */
export function problem(result: ActionResult): string {
	if (signedOut(result)) return SIGNED_OUT;
	// The server's own errors come with a location; without one the request didn't get through.
	const lost = result.type === 'error' && result.location === undefined && result.error.status === 500;
	return lost ? OFFLINE : FAILED;
}

/** Posts a FormData to a page action from code (e.g. a file picked outside a form). */
export async function postAction(action: string, body: FormData = new FormData()) {
	let text: string;
	try {
		const res = await fetch(action, {
			method: 'POST',
			body,
			headers: { 'x-sveltekit-action': 'true' }
		});
		text = await res.text();
	} catch {
		return { ok: false, message: OFFLINE, data: undefined };
	}
	let result: ActionResult;
	try {
		result = deserialize(text);
	} catch {
		// Not a reply from this site, such as a host's own error page.
		return { ok: false, message: FAILED, data: undefined };
	}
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
	let res: Response;
	try {
		res = await fetch(url, {
			method,
			headers: body === undefined || isForm ? undefined : { 'content-type': 'application/json' },
			body: body === undefined ? undefined : isForm ? body : JSON.stringify(body)
		});
	} catch {
		return { ok: false, status: 0, data: null as T, message: OFFLINE };
	}
	let data: unknown = null;
	try {
		data = await res.json();
	} catch {
		// Some replies have no body.
	}
	const reply = String((data as { message?: string } | null)?.message ?? FAILED);
	const message = res.ok ? '' : res.status === 401 ? SIGNED_OUT : reply;
	return { ok: res.ok, status: res.status, data: data as T, message };
}
