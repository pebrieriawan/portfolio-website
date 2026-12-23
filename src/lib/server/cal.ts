import { DAYS, TIME, type Hours, type HoursBlock } from '#lib/availability.ts';
import { isZone } from '#lib/timezones.ts';
import { calKey, removeCalKey, saveCalKey } from './cal-key';
import { getSettings, updateSettings } from './settings';

// Cal.com keeps the hours. The site reads your default schedule there and the admin
// changes that same schedule, so both always show the same thing.

const API = 'https://api.cal.com/v2/schedules';
const API_VERSION = '2024-06-11';
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** The home page reads the hours again after an hour, or 5 minutes after a failed try. */
const FRESH = 60 * 60 * 1000;
const RETRY = 5 * 60 * 1000;

/** Why Cal.com couldn't help, with a message that can be shown as it is. */
export class CalError extends Error {
	/** 'key': Cal.com refused the API key. 'reach': no answer, or an error on their side. */
	constructor(public reason: 'key' | 'reach') {
		super(reason === 'key' ? "Cal.com didn't accept the API key." : "Can't reach Cal.com.");
	}
}

export const calConnected = async () => !!(await calKey());

interface ApiSchedule {
	id: number;
	timeZone: string;
	availability: { days: string[]; startTime: string; endTime: string }[];
}

/** Asks Cal.com with the saved key, or with a new one that's being tried. */
async function call(path: string, method = 'GET', body?: unknown, tried?: string): Promise<ApiSchedule | null> {
	const key = tried ?? (await calKey())?.key;
	if (!key) throw new CalError('key');
	let res: Response;
	let data: { status?: string; data?: ApiSchedule | null } | null;
	try {
		res = await fetch(API + path, {
			method,
			headers: {
				authorization: `Bearer ${key}`,
				'cal-api-version': API_VERSION,
				...(body === undefined ? {} : { 'content-type': 'application/json' })
			},
			body: body === undefined ? undefined : JSON.stringify(body),
			signal: AbortSignal.timeout(10_000)
		});
		data = await res.json().catch(() => null);
	} catch {
		throw new CalError('reach');
	}
	if (res.status === 401 || res.status === 403) throw new CalError('key');
	if (!res.ok || data?.status !== 'success') {
		console.error(`Cal.com answered ${method} ${path || '/'} with ${res.status}`);
		throw new CalError('reach');
	}
	return data.data ?? null;
}

/** Cal.com's schedule as Hours. Days with the same times become one block; no days means null. */
export function toHours(schedule: ApiSchedule | null): Hours | null {
	const blocks: HoursBlock[] = [];
	for (const item of schedule?.availability ?? []) {
		const from = String(item.startTime).slice(0, 5);
		const to = String(item.endTime).slice(0, 5);
		const days = (item.days ?? []).map((d) => WEEK.indexOf(d)).filter((d) => d !== -1);
		if (!days.length || !TIME.test(from) || !TIME.test(to)) continue;
		const same = blocks.find((b) => b.from === from && b.to === to);
		if (same) same.days = [...new Set([...same.days, ...days])].sort((a, b) => a - b);
		else blocks.push({ days: [...new Set(days)].sort((a, b) => a - b), from, to });
	}
	if (!schedule || !blocks.length) return null;
	blocks.sort((a, b) => a.days[0] - b.days[0] || a.from.localeCompare(b.from));
	return { blocks, timeZone: schedule.timeZone };
}

async function remember(hours: Hours | null) {
	await updateSettings({ availability: { hours, checkedAt: Date.now() } });
	return hours;
}

/** Reads the hours from Cal.com and keeps them for the home page. */
export async function readHours(): Promise<Hours | null> {
	const before = await calKey();
	const hours = toHours(await call('/default'));
	// The key was changed or removed meanwhile: these are the hours of the old one.
	return before === (await calKey()) ? remember(hours) : hours;
}

/** Tries a key and saves it once Cal.com accepts it. The old key stays when it doesn't. */
export async function connect(key: string): Promise<Hours | null> {
	const hours = toHours(await call('/default', 'GET', undefined, key));
	await saveCalKey(key);
	failedAt = 0;
	return remember(hours);
}

/** Forgets the key and the hours. The schedule on Cal.com stays as it is. */
export async function disconnect() {
	await removeCalKey();
	await updateSettings({ availability: { hours: null, checkedAt: 0 } });
}

/** Sets the same hours for the chosen days on Cal.com. Days that aren't chosen become unavailable. */
export async function writeHours(block: HoursBlock, timeZone: string): Promise<Hours | null> {
	const availability = [
		{ days: block.days.map((d) => WEEK[d]), startTime: block.from, endTime: block.to }
	];
	const current = await call('/default');
	const saved = current
		? await call(`/${current.id}`, 'PATCH', { availability })
		: await call('', 'POST', { name: 'Working hours', timeZone, isDefault: true, availability });
	return remember(toHours(saved));
}

let refreshing = false;
let failedAt = 0;

/**
 * The hours for the home page: the last ones read, right away. When they're older than an
 * hour they're read again in the background, so a slow Cal.com never slows the page down.
 */
export async function siteHours(): Promise<Hours | null> {
	if (!(await calConnected())) return null;
	const { availability } = await getSettings();
	const now = Date.now();
	if (!refreshing && now - availability.checkedAt > FRESH && now - failedAt > RETRY) {
		refreshing = true;
		readHours()
			.catch((err) => {
				failedAt = Date.now();
				console.error('reading hours failed:', err.message);
			})
			.finally(() => (refreshing = false));
	}
	return availability.hours;
}

/** Checks what the Edit availability form sends. Null when something is off. */
export function parseBlock(body: unknown): HoursBlock | null {
	const { days, from, to } = (body ?? {}) as Partial<Record<keyof HoursBlock, unknown>>;
	if (!Array.isArray(days) || !days.length) return null;
	if (!days.every((d) => Number.isInteger(d) && d >= 0 && d < DAYS.length)) return null;
	if (typeof from !== 'string' || typeof to !== 'string') return null;
	if (!TIME.test(from) || !TIME.test(to) || from >= to) return null;
	return { days: [...new Set(days as number[])].sort((a, b) => a - b), from, to };
}

/** The zone new hours are saved in when Cal.com has no schedule yet. */
export async function ownZone(): Promise<string> {
	const { site } = await getSettings();
	return isZone(site.timeZone) ? site.timeZone : 'UTC';
}
