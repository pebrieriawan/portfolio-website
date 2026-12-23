import { listSocialLinks } from '#lib/server/social.ts';
import { iconCount, iconLabel, iconSvg, withIcons } from '#lib/server/icons.ts';
import { CUSTOM, CUSTOM_ICONS, PLATFORMS } from '#lib/platforms.ts';

export async function load() {
	return {
		links: withIcons(await listSocialLinks()),
		platforms: [...PLATFORMS, CUSTOM].map((p) => ({ ...p, iconSvg: iconSvg(p.icon) })),
		logoCount: iconCount('logos'),
		customIcons: CUSTOM_ICONS.map((ref) => ({ ref, label: iconLabel(ref.split(':')[1]), svg: iconSvg(ref) })).filter((i) => i.svg)
	};
}
