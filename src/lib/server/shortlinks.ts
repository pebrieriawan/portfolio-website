import type { Row } from '@libsql/client';
import { db, now } from './db';
import { iconExists, isWordmark } from './icons';
import { PLATFORMS } from '#lib/platforms.ts';
import { RESERVED_SLUGS, SHORT_PRESETS, SLUG, slugify } from '#lib/sources.ts';

export interface ShortLink {
	id: number;
	slug: string;
	name: string;
	icon: string;
	createdAt: string;
}

/** The icon comes from the name each time, so links made before a logo was added get it too. */
function toShortLink(r: Row): ShortLink {
	const slug = String(r.slug);
	const name = SHORT_PRESETS.find((p) => p.slug === slug)?.name ?? String(r.name);
	return { id: Number(r.id), slug, name, icon: iconForName(name), createdAt: String(r.created_at) };
}

export async function listShortLinks(): Promise<ShortLink[]> {
	const { rows } = await (
		await db()
	).execute('SELECT * FROM short_links ORDER BY created_at DESC, id DESC');
	return rows.map(toShortLink);
}

export async function findShortLink(slug: string): Promise<ShortLink | null> {
	const { rows } = await (
		await db()
	).execute({ sql: 'SELECT * FROM short_links WHERE slug = ?', args: [slug] });
	return rows[0] ? toShortLink(rows[0]) : null;
}

const plain = (name: string) => slugify(name).replace(/-/g, '');

/** The logo when the name is a known place or brand, or else its first letter. */
export function iconForName(name: string): string {
	const key = plain(name);
	const known = [...SHORT_PRESETS, ...PLATFORMS].find((p) => plain(p.name) === key);
	if (known) return known.icon;
	for (const ref of [`logos:${key}-icon`, `logos:${key}`]) if (iconExists(ref) && !isWordmark(ref)) return ref;
	if (/mail|newsletter/.test(key)) return 'app:mail';
	return key ? `letter:${key[0]}` : 'app:link';
}

/** Makes a short link for a source name. Returns an error message, or the new link. */
export async function addShortLink(rawName: string): Promise<ShortLink | string> {
	const name = rawName.trim();
	if (!name) return 'Choose or type where you will share it.';
	if (name.length > 40) return 'Keep it to 40 characters or fewer.';
	const preset = SHORT_PRESETS.find((p) => p.name.toLowerCase() === name.toLowerCase());
	const slug = preset?.slug ?? slugify(name);
	if (!SLUG.test(slug)) return 'Use letters or numbers in the name.';
	if (RESERVED_SLUGS.has(slug)) return `/${slug} is already used by the site. Try another name.`;
	const existing = await findShortLink(slug);
	if (existing) return `You already have a link for ${existing.name}.`;
	const link = {
		slug,
		name: preset?.name ?? name,
		icon: preset?.icon ?? iconForName(name),
		createdAt: now()
	};
	const res = await (
		await db()
	).execute({
		sql: 'INSERT INTO short_links (slug, name, icon, created_at) VALUES (?, ?, ?, ?)',
		args: [link.slug, link.name, link.icon, link.createdAt]
	});
	return { id: Number(res.lastInsertRowid), ...link };
}

export async function removeShortLink(id: number) {
	await (await db()).execute({ sql: 'DELETE FROM short_links WHERE id = ?', args: [id] });
}
