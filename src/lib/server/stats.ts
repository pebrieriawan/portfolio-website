import { createHash } from 'node:crypto';
import { db } from './db';
import { getSettings } from './settings';
import { dayIn } from '#lib/timezones.ts';
import { MAIN_APPS } from '#lib/sources.ts';

type Counter = 'visitors' | 'cv_downloads';

/** The date (YYYY-MM-DD) in the time zone set in Settings. */
export async function today(date = new Date()): Promise<string> {
	return dayIn((await getSettings()).site.timeZone, date);
}

export async function getStats(): Promise<{
	visitors: number;
	cvDownloads: number;
}> {
	const { rows } = await (await db()).execute('SELECT key, value FROM stats');
	const m = Object.fromEntries(rows.map((r) => [String(r.key), Number(r.value)]));
	return { visitors: m.visitors ?? 0, cvDownloads: m.cv_downloads ?? 0 };
}

/** Adds one to a total and to today's count. */
export async function bump(key: Counter) {
	await (
		await db()
	).batch(
		[
			{
				sql: 'INSERT INTO stats (key, value) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET value = value + 1',
				args: [key]
			},
			{
				sql: 'INSERT INTO daily_stats (day, key, value) VALUES (?, ?, 1) ON CONFLICT(day, key) DO UPDATE SET value = value + 1',
				args: [await today(), key]
			}
		],
		'write'
	);
}

/**
 * Counts a visitor once per day, with where they came from. Only a hash of the
 * IP address and browser is kept, and only for the current day.
 */
export async function countVisit(ip: string, userAgent: string, source: string) {
	const day = await today();
	const hash = createHash('sha256').update(`${day}|${ip}|${userAgent}`).digest('hex').slice(0, 32);
	const c = await db();
	const res = await c.execute({
		sql: 'INSERT OR IGNORE INTO visitors (day, hash) VALUES (?, ?)',
		args: [day, hash]
	});
	if (res.rowsAffected === 0) return;
	await bump('visitors');
	await c.batch(
		[
			{
				sql: 'INSERT INTO visit_sources (day, source, count) VALUES (?, ?, 1) ON CONFLICT(day, source) DO UPDATE SET count = count + 1',
				args: [day, source]
			},
			{ sql: 'DELETE FROM visitors WHERE day < ?', args: [day] }
		],
		'write'
	);
}

// Where a visit came from. A source is stored as a key: "app:instagram" for
// the 8 apps, "short:cv" for a short link, "site:google" for any other site,
// and "direct" when nothing says.

/** In-app browsers name themselves in the User-Agent. Threads comes first, as it also says Instagram. */
const APP_AGENTS: [RegExp, string][] = [
	[/\bBarcelona\b/, 'threads'],
	[/Instagram/i, 'instagram'],
	[/FBAN|FBAV|FB_IAB|FBIOS|\[FB/, 'facebook'],
	[/musical_ly|BytedanceWebview|TikTok|trill_/i, 'tiktok'],
	[/LinkedInApp/i, 'linkedin'],
	[/Twitter/i, 'x']
];

/** Sites that send visitors, by domain. Subdomains such as l.instagram.com count too. */
const APP_HOSTS: [string, string][] = [
	['instagram.com', 'instagram'],
	['facebook.com', 'facebook'],
	['fb.com', 'facebook'],
	['fb.me', 'facebook'],
	['tiktok.com', 'tiktok'],
	['linkedin.com', 'linkedin'],
	['lnkd.in', 'linkedin'],
	['t.co', 'x'],
	['x.com', 'x'],
	['twitter.com', 'x'],
	['threads.net', 'threads'],
	['threads.com', 'threads'],
	['youtube.com', 'youtube'],
	['youtu.be', 'youtube'],
	['github.com', 'github']
];

const SECOND_LEVEL = new Set([
	'co',
	'com',
	'net',
	'org',
	'ac',
	'go',
	'or',
	'gov',
	'edu',
	'ne',
	'web',
	'my',
	'sch'
]);

const isDomain = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/** "www.google.co.id" -> "google" */
export function siteName(host: string): string {
	const labels = host.toLowerCase().replace(/\.$/, '').split('.');
	if (labels.length > 1) labels.pop();
	if (labels.length > 1 && SECOND_LEVEL.has(labels[labels.length - 1])) labels.pop();
	return labels[labels.length - 1] || host;
}

export function detectSource(userAgent: string, referer: string | null, ownHost: string): string {
	for (const [re, id] of APP_AGENTS) if (re.test(userAgent)) return `app:${id}`;
	if (!referer) return 'direct';
	let host: string;
	try {
		host = new URL(referer).hostname.toLowerCase();
	} catch {
		return 'direct';
	}
	if (!host || host === ownHost.split(':')[0].toLowerCase()) return 'direct';
	for (const [domain, id] of APP_HOSTS) if (isDomain(host, domain)) return `app:${id}`;
	const name = siteName(host).replace(/[^a-z0-9-]/g, '');
	return name ? `site:${name}` : 'direct';
}

const SITE_NAMES: Record<string, string> = {
	duckduckgo: 'DuckDuckGo',
	bing: 'Bing',
	google: 'Google',
	yahoo: 'Yahoo'
};

/** The name shown for a source key. Short links use their own name. */
export function sourceName(key: string, shortNames: Map<string, string>): string {
	if (key === 'direct') return 'Direct';
	const [kind, id = ''] = key.split(':');
	if (kind === 'app') return MAIN_APPS.find((a) => a.id === id)?.name ?? id;
	if (kind === 'short') return shortNames.get(id) ?? `/${id}`;
	if (kind === 'site') return SITE_NAMES[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
	return key;
}

export interface DayCount {
	day: string;
	visitors: number;
	cvDownloads: number;
}

/** Visitors and CV downloads for each of the last `days` days, oldest first. */
export async function dailyCounts(days = 30): Promise<DayCount[]> {
	const list: DayCount[] = [];
	const now = Date.now();
	const tz = (await getSettings()).site.timeZone;
	for (let i = days - 1; i >= 0; i--) {
		list.push({
			day: dayIn(tz, new Date(now - i * 86_400_000)),
			visitors: 0,
			cvDownloads: 0
		});
	}
	const { rows } = await (
		await db()
	).execute({
		sql: 'SELECT day, key, value FROM daily_stats WHERE day >= ?',
		args: [list[0].day]
	});
	const byDay = new Map(list.map((d) => [d.day, d]));
	for (const r of rows) {
		const d = byDay.get(String(r.day));
		if (!d) continue;
		if (r.key === 'visitors') d.visitors = Number(r.value);
		else if (r.key === 'cv_downloads') d.cvDownloads = Number(r.value);
	}
	return list;
}

/** Visits per source, most first. With `since`, only from that day on. */
export async function sourceCounts(since?: string): Promise<{ source: string; count: number }[]> {
	const { rows } = await (
		await db()
	).execute({
		sql: `SELECT source, SUM(count) AS n FROM visit_sources ${since ? 'WHERE day >= ?' : ''} GROUP BY source ORDER BY n DESC`,
		args: since ? [since] : []
	});
	return rows.map((r) => ({ source: String(r.source), count: Number(r.n) }));
}
