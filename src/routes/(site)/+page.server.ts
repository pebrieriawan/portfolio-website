import { listBadges } from '#lib/server/badges.ts';
import { withIcons } from '#lib/server/icons.ts';

export async function load() {
	const badges = await listBadges();
	return { badges: withIcons(badges) };
}
