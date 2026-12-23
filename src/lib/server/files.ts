import { randomUUID } from 'node:crypto';
import type { FileMeta } from '#lib/types.ts';
import { db, now } from './db';

export async function saveFile(file: { name: string; mime: string; data: Uint8Array }): Promise<string> {
	const id = randomUUID();
	await (await db()).execute({
		sql: 'INSERT INTO files (id, name, mime, size, data, created_at) VALUES (?, ?, ?, ?, ?, ?)',
		args: [id, file.name, file.mime, file.data.byteLength, file.data, now()]
	});
	return id;
}

export async function getFile(id: string): Promise<(FileMeta & { data: Uint8Array<ArrayBuffer> }) | null> {
	const { rows } = await (await db()).execute({ sql: 'SELECT * FROM files WHERE id = ?', args: [id] });
	const r = rows[0];
	if (!r) return null;
	return {
		id: String(r.id),
		name: String(r.name),
		mime: String(r.mime),
		size: Number(r.size),
		createdAt: String(r.created_at),
		data: new Uint8Array(r.data as ArrayBuffer)
	};
}

/** Everything about a file except its content, which can be 10 MB. */
export async function getFileMeta(id: string | null): Promise<FileMeta | null> {
	if (!id) return null;
	const { rows } = await (await db()).execute({
		sql: 'SELECT id, name, mime, size, created_at FROM files WHERE id = ?',
		args: [id]
	});
	const r = rows[0];
	return r
		? { id: String(r.id), name: String(r.name), mime: String(r.mime), size: Number(r.size), createdAt: String(r.created_at) }
		: null;
}

export async function deleteFile(id: string | null) {
	if (!id) return;
	await (await db()).execute({ sql: 'DELETE FROM files WHERE id = ?', args: [id] });
}
