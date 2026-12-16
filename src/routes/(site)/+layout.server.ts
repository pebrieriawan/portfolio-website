import { getSettings } from '#lib/server/settings.ts';
import { emailFromLinks, listSocialLinks } from '#lib/server/social.ts';
import { withIcons } from '#lib/server/icons.ts';

export async function load() {
	const [settings, links] = await Promise.all([getSettings(), listSocialLinks()]);
	return {
		settings,
		socialLinks: withIcons(links.filter((l) => l.visible)),
		// Send email and Get in touch use the Email entry, even when its button is hidden.
		email: emailFromLinks(links)
	};
}
