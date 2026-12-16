import type { SocialLink } from '#lib/types.ts';
import { db } from './db';

export async function listSocialLinks(opts: { visibleOnly?: boolean } = {}): Promise<SocialLink[]> {
	const where = opts.visibleOnly ? 'WHERE visible = 1' : '';
	const { rows } = await (await db()).execute(`SELECT * FROM social_links ${where} ORDER BY position, id`);
	return rows.map((r) => ({
		id: Number(r.id),
		platform: String(r.platform),
		label: String(r.label),
		url: String(r.url),
		icon: String(r.icon),
		visible: Number(r.visible) === 1,
		position: Number(r.position)
	}));
}

export async function addSocialLink(l: Pick<SocialLink, 'platform' | 'label' | 'url' | 'icon'>): Promise<number> {
	const res = await (await db()).execute({
		sql: `INSERT INTO social_links (platform, label, url, icon, visible, position)
		      VALUES (?, ?, ?, ?, 1, (SELECT COALESCE(MAX(position), -1) + 1 FROM social_links))`,
		args: [l.platform, l.label, l.url, l.icon]
	});
	return Number(res.lastInsertRowid);
}

export async function updateSocialLink(id: number, l: Partial<Pick<SocialLink, 'label' | 'url' | 'icon' | 'visible'>>) {
	const sets: string[] = [];
	const args: (string | number)[] = [];
	if (l.label !== undefined) (sets.push('label = ?'), args.push(l.label));
	if (l.url !== undefined) (sets.push('url = ?'), args.push(l.url));
	if (l.icon !== undefined) (sets.push('icon = ?'), args.push(l.icon));
	if (l.visible !== undefined) (sets.push('visible = ?'), args.push(l.visible ? 1 : 0));
	if (!sets.length) return;
	await (await db()).execute({ sql: `UPDATE social_links SET ${sets.join(', ')} WHERE id = ?`, args: [...args, id] });
}

export async function removeSocialLink(id: number) {
	await (await db()).execute({ sql: 'DELETE FROM social_links WHERE id = ?', args: [id] });
}

export async function reorderSocialLinks(ids: number[]) {
	await (await db()).batch(
		ids.map((id, i) => ({ sql: 'UPDATE social_links SET position = ? WHERE id = ?', args: [i, id] })),
		'write'
	);
}

/** The address from the first Email (mailto:) entry, used by Send email and Get in touch. */
export function emailFromLinks(links: Pick<SocialLink, 'url'>[]): string {
	const link = links.find((l) => /^mailto:/i.test(l.url));
	return link ? decodeURIComponent(link.url.replace(/^mailto:/i, '').split('?')[0]) : '';
}
