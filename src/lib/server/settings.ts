import type { Settings } from '#lib/types.ts';
import { db } from './db';
import { defaultSettings } from './seed';

let cached: Settings | null = null;

/** Accent colors that were taken out of the list. A site that still uses one
 * keeps the same color as a custom accent. */
const RETIRED_ACCENTS: Record<string, string> = { orange: '#f97316', fuchsia: '#d946ef', teal: '#14b8a6' };

export async function getSettings(): Promise<Settings> {
	if (cached) return structuredClone(cached);
	const { rows } = await (await db()).execute('SELECT key, value FROM settings');
	const stored = Object.fromEntries(rows.map((r) => [String(r.key), JSON.parse(String(r.value))]));
	cached = {
		profile: { ...defaultSettings.profile, ...stored.profile },
		site: { ...defaultSettings.site, ...stored.site },
		theme: { ...defaultSettings.theme, ...stored.theme },
		sections: { ...defaultSettings.sections, ...stored.sections }
	};
	const retired = RETIRED_ACCENTS[cached.theme.accent];
	if (retired) cached.theme = { ...cached.theme, accent: 'custom', customAccent: retired };
	return structuredClone(cached);
}

export async function saveSettings<K extends keyof Settings>(key: K, value: Settings[K]) {
	await (await db()).execute({
		sql: 'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
		args: [String(key), JSON.stringify(value)]
	});
	cached = null;
}
