import { error, type RequestEvent } from '@sveltejs/kit';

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

const BOT = /bot|crawl|spider|slurp|preview|monitor|curl|wget|lighthouse|headless|facebookexternalhit|whatsapp|embedly|vkshare|skypeuri/i;

/** Whether a request counts in the stats: not a bot, a check without opening, or the admin on their own site. */
export function isVisitor({ request, cookies }: Pick<RequestEvent, 'request' | 'cookies'>): boolean {
	const ua = request.headers.get('user-agent') ?? '';
	return !!ua && !BOT.test(ua) && request.method !== 'HEAD' && !cookies.get('session');
}

/**
 * The visitor's IP address. Behind a proxy the forwarded
 * address can carry a port ("1.2.3.4:5678"), which is dropped so one person counts once.
 */
export function clientIp(getClientAddress: () => string): string {
	let ip: string;
	try {
		ip = getClientAddress();
	} catch {
		return 'unknown';
	}
	const v6 = ip.match(/^\[([^\]]+)\](?::\d+)?$/);
	if (v6) return v6[1];
	const v4 = ip.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
	return v4 ? v4[1] : ip;
}
