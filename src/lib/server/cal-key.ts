import { db } from './db';
import { lock, unlock } from './secret';

// The Cal.com API key, added in the admin and stored encrypted. It has its own row and is
// never part of getSettings(), so it can't end up in a page by accident.

const ROW = 'calKey';

export interface CalKey {
	/** Null when the key can't be unlocked, for example after SECRET_KEY changed. */
	key: string | null;
	/** The last characters, to tell keys apart. */
	end: string;
}

let cached: { key: CalKey | null } | null = null;

export async function calKey(): Promise<CalKey | null> {
	if (cached) return cached.key;
	const { rows } = await (await db()).execute({ sql: 'SELECT value FROM settings WHERE key = ?', args: [ROW] });
	const stored: { locked?: string; end?: string } = rows[0] ? JSON.parse(String(rows[0].value)) : {};
	const key = stored.locked ? { key: unlock(stored.locked), end: stored.end ?? '' } : null;
	cached = { key };
	return key;
}

export async function saveCalKey(key: string) {
	await (await db()).execute({
		sql: 'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
		args: [ROW, JSON.stringify({ locked: lock(key), end: key.slice(-4) })]
	});
	cached = null;
}

export async function removeCalKey() {
	await (await db()).execute({ sql: 'DELETE FROM settings WHERE key = ?', args: [ROW] });
	cached = null;
}
