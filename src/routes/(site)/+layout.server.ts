import { getSettings } from '#lib/server/settings.ts';
import { listSocialLinks } from '#lib/server/social.ts';
import { withIcons } from '#lib/server/icons.ts';

export async function load() {
	const [settings, links] = await Promise.all([getSettings(), listSocialLinks()]);
	return {
		settings,
		socialLinks: withIcons(links.filter((l) => l.visible)),
		// The Send email button uses the email set in Profile.
		email: settings.profile.email
	};
}
