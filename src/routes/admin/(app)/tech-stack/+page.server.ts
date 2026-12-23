import { listBadges } from '#lib/server/badges.ts';
import { iconCount, withIcons } from '#lib/server/icons.ts';

export async function load() {
	return { badges: withIcons(await listBadges()), logoCount: iconCount('logos') };
}
