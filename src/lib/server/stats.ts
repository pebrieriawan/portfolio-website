import { createHash } from 'node:crypto';
import { db } from './db';
import { getSettings } from './settings';
import { dayIn } from '#lib/timezones.ts';
import { MAIN_APPS } from '#lib/sources.ts';
import { networkOf } from './http';

type Counter = 'visitors' | 'cv_downloads' | `project:${number}`;

/** The date (YYYY-MM-DD) in the time zone set in Settings. */
export async function today(date = new Date()): Promise<string> {
	return dayIn((await getSettings()).site.timeZone, date);
}

/** Adds one to a total and to today's count. Project clicks use the key "project:<id>". */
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

// How much one network can add in a day, so nobody can fill the numbers by
// pretending to be many browsers. High enough for an office or a campus.
const VISITS_PER_NETWORK = 50;
const CLICKS_PER_NETWORK = 200;
const perNetwork = new Map<string, number>();
let countedDay = '';

/**
 * True the first time a person does something on a day. Only a hash of the IP
 * address and browser is kept, and the hashes of earlier days are deleted.
 */
async function firstToday(ip: string, userAgent: string, what = '', most = VISITS_PER_NETWORK): Promise<boolean> {
	const day = await today();
	if (day !== countedDay) {
		perNetwork.clear();
		countedDay = day;
	}
	const network = `${networkOf(ip)}${what.split(':')[0]}`;
	const soFar = perNetwork.get(network) ?? 0;
	if (soFar >= most) return false;
	const hash = createHash('sha256').update(`${day}|${ip}|${userAgent}${what}`).digest('hex').slice(0, 32);
	const [added] = await (
		await db()
	).batch(
		[
			{ sql: 'INSERT OR IGNORE INTO visitors (day, hash) VALUES (?, ?)', args: [day, hash] },
			{ sql: 'DELETE FROM visitors WHERE day < ?', args: [day] }
		],
		'write'
	);
	if (!added.rowsAffected) return false;
	perNetwork.set(network, soFar + 1);
	return true;
}

/** Different sites kept per day. After that, new ones count together as "Other". */
const SITES_PER_DAY = 50;

/** Counts a visitor once a day, with where they came from. */
export async function countVisit(ip: string, userAgent: string, source: string) {
	if (!(await firstToday(ip, userAgent))) return;
	await bump('visitors');
	const day = await today();
	const c = await db();
	if (source.startsWith('site:')) {
		const { rows } = await c.execute({
			sql: "SELECT COUNT(*) AS n, MAX(source = ?) AS known FROM visit_sources WHERE day = ? AND source LIKE 'site:%'",
			args: [source, day]
		});
		if (!Number(rows[0].known) && Number(rows[0].n) >= SITES_PER_DAY) source = 'site:other';
	}
	await c.execute({
		sql: 'INSERT INTO visit_sources (day, source, count) VALUES (?, ?, 1) ON CONFLICT(day, source) DO UPDATE SET count = count + 1',
		args: [day, source]
	});
}

/** Counts a CV download once per visitor and day. */
export async function countCvDownload(ip: string, userAgent: string) {
	if (await firstToday(ip, userAgent, '|cv')) await bump('cv_downloads');
}

// Where a visit came from. A source is stored as a key: "app:instagram" for
// the 8 apps, "short:cv" for a short link, "site:google" for any other site,
// and "direct" when nothing says.

/** In-app browsers, by User-Agent. Threads comes first, as its own also says Instagram. */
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

/** Android apps that send visitors, by package name. */
const ANDROID_APPS: [RegExp, string][] = [
	[/^com\.instagram\.barcelona/, 'app:threads'],
	[/^com\.instagram\./, 'app:instagram'],
	[/^com\.facebook\./, 'app:facebook'],
	[/^com\.linkedin\./, 'app:linkedin'],
	[/^com\.twitter\./, 'app:x'],
	[/^com\.(zhiliaoapp\.musically|ss\.android\.ugc)/, 'app:tiktok'],
	[/^com\.google\.android\.youtube/, 'app:youtube'],
	[/^com\.github\./, 'app:github'],
	[/^com\.google\./, 'site:google']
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

/** The source key for a visit. In-app browsers go first, as they often leave out the Referer. */
export function detectSource(userAgent: string, referer: string | null, ownHost: string): string {
	for (const [re, id] of APP_AGENTS) if (re.test(userAgent)) return `app:${id}`;
	if (!referer) return 'direct';
	let host: string;
	try {
		const from = new URL(referer);
		host = from.hostname.toLowerCase();
		// "android-app://com.slack/": the maker's name comes second.
		if (from.protocol === 'android-app:') {
			const known = ANDROID_APPS.find(([re]) => re.test(host));
			if (known) return known[1];
			host = host.split('.').slice(0, 2).reverse().join('.');
		}
	} catch {
		return 'direct';
	}
	if (!host || host === ownHost.split(':')[0].toLowerCase()) return 'direct';
	for (const [domain, id] of APP_HOSTS) if (isDomain(host, domain)) return `app:${id}`;
	const name = siteName(host).replace(/[^a-z0-9-]/g, '').slice(0, 40);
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

/** Counts a click on a project card once per visitor, project and day. */
export async function countProjectClick(id: number, ip: string, userAgent: string) {
	if (await firstToday(ip, userAgent, `|project:${id}`, CLICKS_PER_NETWORK)) await bump(`project:${id}`);
}

export interface OverviewDay {
	day: string;
	visitors: number;
	cvDownloads: number;
	/** Visits from the social apps (Instagram, LinkedIn and the rest). */
	social: number;
	/** Visits per source key, like "app:linkedin" or "short:cv". */
	sources: Record<string, number>;
	/** Clicks per project id. */
	projects: Record<number, number>;
}

/** Everything the Overview needs, one entry per day for the last `days` days, oldest first. */
export async function overviewDays(days = 364): Promise<OverviewDay[]> {
	const list: OverviewDay[] = [];
	const last = await today();
	const end = Date.parse(`${last}T00:00:00Z`);
	for (let i = days - 1; i >= 0; i--) {
		list.push({
			// By calendar date: a day isn't always 24 hours long where clocks change.
			day: new Date(end - i * 86_400_000).toISOString().slice(0, 10),
			visitors: 0,
			cvDownloads: 0,
			social: 0,
			sources: {},
			projects: {}
		});
	}
	const since = list[0].day;
	const c = await db();
	// Hashes of earlier days are no longer needed, also when nobody visits today.
	await c.execute({ sql: 'DELETE FROM visitors WHERE day < ?', args: [last] });
	const [stats, sources] = await Promise.all([
		c.execute({ sql: 'SELECT day, key, value FROM daily_stats WHERE day >= ?', args: [since] }),
		c.execute({ sql: 'SELECT day, source, count FROM visit_sources WHERE day >= ?', args: [since] })
	]);
	const byDay = new Map(list.map((d) => [d.day, d]));
	for (const r of stats.rows) {
		const d = byDay.get(String(r.day));
		if (!d) continue;
		const key = String(r.key);
		if (key === 'visitors') d.visitors = Number(r.value);
		else if (key === 'cv_downloads') d.cvDownloads = Number(r.value);
		else if (key.startsWith('project:')) d.projects[Number(key.slice(8))] = Number(r.value);
	}
	for (const r of sources.rows) {
		const d = byDay.get(String(r.day));
		if (!d) continue;
		const key = String(r.source);
		d.sources[key] = Number(r.count);
		if (key.startsWith('app:')) d.social += Number(r.count);
	}
	return list;
}

/** The first day anyone visited, or null when nobody has yet, and the visitors since then. */
export async function visitorsAllTime(): Promise<{ firstVisit: string | null; total: number }> {
	const { rows } = await (
		await db()
	).execute("SELECT MIN(day) AS day, SUM(value) AS n FROM daily_stats WHERE key = 'visitors' AND value > 0");
	return { firstVisit: rows[0]?.day ? String(rows[0].day) : null, total: Number(rows[0]?.n ?? 0) };
}
