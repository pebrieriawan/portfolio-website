import { listSocialLinks } from '#lib/server/social.ts';
import { iconCount, iconSvg, withIcons } from '#lib/server/icons.ts';
import { CUSTOM, PLATFORMS } from '#lib/platforms.ts';

export async function load() {
	return {
		links: withIcons(await listSocialLinks()),
		platforms: [...PLATFORMS, CUSTOM].map((p) => ({ ...p, iconSvg: iconSvg(p.icon) })),
		logoCount: iconCount('logos')
	};
}
