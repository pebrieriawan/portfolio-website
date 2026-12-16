import type { Settings } from '#lib/types.ts';
import { db } from './db';
import { defaultSettings } from './seed';

export async function getSettings(): Promise<Settings> {
	const { rows } = await (await db()).execute('SELECT key, value FROM settings');
	const stored = Object.fromEntries(rows.map((r) => [String(r.key), JSON.parse(String(r.value))]));
	return {
		profile: { ...defaultSettings.profile, ...stored.profile },
		site: { ...defaultSettings.site, ...stored.site },
		theme: { ...defaultSettings.theme, ...stored.theme },
		sections: { ...defaultSettings.sections, ...stored.sections }
	};
}

export async function saveSettings<K extends keyof Settings>(key: K, value: Settings[K]) {
	await (await db()).execute({
		sql: 'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
		args: [String(key), JSON.stringify(value)]
	});
}
