import type { Badge } from '#lib/types.ts';
import { db } from './db';

export async function listBadges(): Promise<Badge[]> {
	const { rows } = await (await db()).execute('SELECT * FROM badges ORDER BY position, id');
	return rows.map((r) => ({ id: Number(r.id), name: String(r.name), icon: String(r.icon), position: Number(r.position) }));
}

export async function hasBadges(): Promise<boolean> {
	const { rows } = await (await db()).execute('SELECT 1 FROM badges LIMIT 1');
	return rows.length > 0;
}

export async function addBadge(name: string, icon: string): Promise<number> {
	const res = await (await db()).execute({
		sql: 'INSERT INTO badges (name, icon, position) VALUES (?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM badges))',
		args: [name, icon]
	});
	return Number(res.lastInsertRowid);
}

export async function removeBadge(id: number) {
	await (await db()).execute({ sql: 'DELETE FROM badges WHERE id = ?', args: [id] });
}

export async function reorderBadges(ids: number[]) {
	await (await db()).batch(
		ids.map((id, i) => ({ sql: 'UPDATE badges SET position = ? WHERE id = ?', args: [i, id] })),
		'write'
	);
}
