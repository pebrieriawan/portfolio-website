import { error, type RequestEvent } from '@sveltejs/kit';

/** Reads a list of numeric ids from a JSON body like { "ids": [3, 1, 2] }. */
export async function readIds(request: Request): Promise<number[]> {
	const body = await request.json().catch(() => null);
	const ids = (body as { ids?: unknown } | null)?.ids;
	if (!Array.isArray(ids) || !ids.every((n) => Number.isInteger(n))) error(400, 'Send a list of ids.');
	return ids as number[];
}

/** A row id from the address. Anything that can't be one answers 404. */
export function readId(value: string): number {
	const id = Number(value);
	if (!Number.isInteger(id) || id <= 0) error(404, 'Not found');
	return id;
}

const BOT = /(?<!cu)bot|crawl|spider|slurp|preview|monitor|curl|wget|lighthouse|headless|facebookexternalhit|whatsapp|embedly|vkshare|skypeuri|alwayson|^(python|go-http|axios|node|java|php|ruby|perl|libwww|httpie|postman)/i;

/** Whether a request counts in the stats: no bots, no HEAD requests, and not the admin. */
export function isVisitor({ request, cookies }: Pick<RequestEvent, 'request' | 'cookies'>): boolean {
	const ua = request.headers.get('user-agent') ?? '';
	return !!ua && !BOT.test(ua) && request.method !== 'HEAD' && !cookies.get('session');
}

/** The network an address belongs to. A home or phone with IPv6 has a whole range (/64) of its own. */
export function networkOf(ip: string): string {
	const v4 = ip.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
	if (v4) return v4[1];
	if (!ip.includes(':')) return ip;
	const [head, tail] = ip.split('%')[0].toLowerCase().split('::');
	const left = head ? head.split(':') : [];
	const right = tail ? tail.split(':') : [];
	const all = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
	return all.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, '')).join(':');
}

/**
 * The visitor's IP address. Behind a proxy such as Azure App Service the forwarded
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
