import { createHash } from 'node:crypto';
import { db } from './db';

export async function getStats(): Promise<{ visitors: number; cvDownloads: number }> {
	const { rows } = await (await db()).execute('SELECT key, value FROM stats');
	const m = Object.fromEntries(rows.map((r) => [String(r.key), Number(r.value)]));
	return { visitors: m.visitors ?? 0, cvDownloads: m.cv_downloads ?? 0 };
}

export async function bump(key: 'visitors' | 'cv_downloads') {
	await (await db()).execute({
		sql: 'INSERT INTO stats (key, value) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET value = value + 1',
		args: [key]
	});
}

/**
 * Counts a visitor once per day. Only a hash of the IP address and browser
 * is kept, and only for the current day.
 */
export async function countVisit(ip: string, userAgent: string) {
	const day = new Date().toISOString().slice(0, 10);
	const hash = createHash('sha256').update(`${day}|${ip}|${userAgent}`).digest('hex').slice(0, 32);
	const c = await db();
	const res = await c.execute({ sql: 'INSERT OR IGNORE INTO visitors (day, hash) VALUES (?, ?)', args: [day, hash] });
	if (res.rowsAffected > 0) {
		await bump('visitors');
		await c.execute({ sql: 'DELETE FROM visitors WHERE day < ?', args: [day] });
	}
}
