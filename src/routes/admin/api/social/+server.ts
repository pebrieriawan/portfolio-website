import { error, json } from '@sveltejs/kit';
import { addSocialLink, linkConflict, listSocialLinks } from '#lib/server/social.ts';
import { iconExists, iconSvg } from '#lib/server/icons.ts';
import { linkError, normalizeLink, platformById } from '#lib/platforms.ts';

/** Adds a link: { "platform": "github", "label": "GitHub", "url": "https://..." }. */
export async function POST({ request }) {
	const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
	const platform = platformById(String(body?.platform ?? 'custom'));
	const label = String(body?.label ?? '').trim().slice(0, 30);
	const url = normalizeLink(String(body?.url ?? ''));
	let icon = String(body?.icon ?? platform.icon);
	if (!iconExists(icon)) icon = platform.icon;
	if (!label) error(400, 'Add a label.');
	const problem = linkError(url, platform);
	if (problem) error(400, problem);
	const conflict = linkConflict(await listSocialLinks(), { platform: platform.id, url });
	if (conflict) error(400, conflict);
	const link = { platform: platform.id, label, url, icon };
	const id = await addSocialLink(link);
	return json({ id, ...link, visible: true, iconSvg: iconSvg(icon) });
}
