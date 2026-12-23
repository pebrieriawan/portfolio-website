import type { Settings } from '#lib/types.ts';
import { db } from './db';
import { defaultSettings } from './seed';

let cached: Settings | null = null;
let version = 0;

/** Reads the settings again next time. A read that's still running won't be kept either. */
function forget() {
	cached = null;
	version++;
}

/**
 * Accent colors that were taken out of the list. A site that still uses one keeps the same
 * color as a custom accent.
 */
const RETIRED_ACCENTS: Record<string, string> = { orange: '#f97316', fuchsia: '#d946ef', teal: '#14b8a6' };

/** All settings, with the starter value for anything that was never saved. */
export async function getSettings(): Promise<Settings> {
	if (cached) return structuredClone(cached);
	const started = version;
	const { rows } = await (await db()).execute('SELECT key, value FROM settings');
	const stored = Object.fromEntries(rows.map((r) => [String(r.key), JSON.parse(String(r.value))]));
	const settings: Settings = {
		profile: { ...defaultSettings.profile, ...stored.profile },
		site: { ...defaultSettings.site, ...stored.site },
		theme: { ...defaultSettings.theme, ...stored.theme },
		sections: { ...defaultSettings.sections, ...stored.sections },
		contact: { ...defaultSettings.contact, ...stored.contact },
		availability: { ...defaultSettings.availability, ...stored.availability }
	};
	// The email used to live in Social links as an Email entry. A site saved before the move
	// keeps that address (the first one, which the site used) until it's changed in Profile.
	if (stored.profile && stored.profile.email === undefined) {
		const { rows: mail } = await (
			await db()
		).execute("SELECT url FROM social_links WHERE url LIKE 'mailto:%' ORDER BY position, id LIMIT 1");
		settings.profile.email = mail[0] ? decodeURIComponent(String(mail[0].url).slice(7).split('?')[0]) : '';
	}
	const retired = RETIRED_ACCENTS[settings.theme.accent];
	if (retired) settings.theme = { ...settings.theme, accent: 'custom', customAccent: retired };
	if (started === version) cached = settings;
	return structuredClone(settings);
}

/** What to change, by group: { profile: { email } }. Everything left out stays as it is. */
type Changes = { [K in keyof Settings]?: Partial<Settings[K]> };

let queue: Promise<unknown> = Promise.resolve();

/**
 * Saves only the given fields. One save runs at a time and starts from what's in the
 * database, so two saves close together never bring back each other's old text.
 */
export function updateSettings(changes: Changes): Promise<{ before: Settings; after: Settings }> {
	const save = queue.then(async () => {
		forget();
		const before = await getSettings();
		const after = structuredClone(before);
		const rows = (Object.keys(changes) as (keyof Settings)[]).map((key) => {
			Object.assign(after[key], changes[key]);
			// Fields from older versions drop out here.
			const value = Object.fromEntries(Object.keys(defaultSettings[key]).map((k) => [k, (after[key] as object)[k as never]]));
			return {
				sql: 'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
				args: [key, JSON.stringify(value)]
			};
		});
		await (await db()).batch(rows, 'write');
		forget();
		return { before, after };
	});
	queue = save.catch(() => {});
	return save;
}
