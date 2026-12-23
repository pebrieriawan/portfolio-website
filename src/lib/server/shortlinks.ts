import { db, now } from './db';
import { iconExists } from './icons';
import { RESERVED_SLUGS, SHORT_PRESETS, SLUG, slugify } from '#lib/sources.ts';

export interface ShortLink {
	id: number;
	slug: string;
	name: string;
	icon: string;
	createdAt: string;
}

export async function listShortLinks(): Promise<ShortLink[]> {
	const { rows } = await (
		await db()
	).execute('SELECT * FROM short_links ORDER BY created_at DESC, id DESC');
	return rows.map((r) => ({
		id: Number(r.id),
		slug: String(r.slug),
		name: String(r.name),
		icon: String(r.icon),
		createdAt: String(r.created_at)
	}));
}

export async function findShortLink(slug: string): Promise<ShortLink | null> {
	const { rows } = await (
		await db()
	).execute({ sql: 'SELECT * FROM short_links WHERE slug = ?', args: [slug] });
	const r = rows[0];
	return r
		? {
				id: Number(r.id),
				slug: String(r.slug),
				name: String(r.name),
				icon: String(r.icon),
				createdAt: String(r.created_at)
			}
		: null;
}

/** A brand logo when the name matches one, or a plain link icon. */
export function iconForName(name: string): string {
	const key = slugify(name).replace(/-/g, '');
	const preset = SHORT_PRESETS.find((p) => slugify(p.name).replace(/-/g, '') === key);
	if (preset) return preset.icon;
	for (const ref of [`logos:${key}-icon`, `logos:${key}`]) if (iconExists(ref)) return ref;
	if (/mail|newsletter/.test(key)) return 'app:mail';
	return 'app:link';
}

/** Makes a short link for a source name. Returns an error message, or the new link. */
export async function addShortLink(rawName: string): Promise<ShortLink | string> {
	const name = rawName.trim().slice(0, 40);
	if (!name) return 'Choose or type where you will share it.';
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
