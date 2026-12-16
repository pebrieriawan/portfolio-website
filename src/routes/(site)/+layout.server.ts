import { getSettings } from '#lib/server/settings.ts';
import { listSocialLinks } from '#lib/server/social.ts';
import { withIcons } from '#lib/server/icons.ts';

export async function load() {
	const [settings, socialLinks] = await Promise.all([getSettings(), listSocialLinks({ visibleOnly: true })]);
	return { settings, socialLinks: withIcons(socialLinks) };
}
