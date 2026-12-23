import { error, json } from '@sveltejs/kit';
import { addBadge, listBadges } from '#lib/server/badges.ts';
import { iconExists, iconSvg } from '#lib/server/icons.ts';

/** Adds a badge: { "name": "Svelte", "icon": "logos:svelte-icon" }. */
export async function POST({ request }) {
	const body = (await request.json().catch(() => null)) as { name?: unknown; icon?: unknown } | null;
	const name = String(body?.name ?? '').trim().slice(0, 40);
	const icon = String(body?.icon ?? '');
	if (!name || !icon.startsWith('logos:') || !iconExists(icon)) error(400, 'Pick a logo to add.');
	// The window hides badges you have, but another tab may have added one meanwhile.
	if ((await listBadges()).some((b) => b.icon === icon)) error(409, 'You already added this badge.');
	const id = await addBadge(name, icon);
	return json({ id, name, icon, iconSvg: iconSvg(icon) });
}
