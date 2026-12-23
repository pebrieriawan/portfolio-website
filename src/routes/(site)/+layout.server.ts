import { getSettings } from '#lib/server/settings.ts';
import { listSocialLinks } from '#lib/server/social.ts';
import { withIcons } from '#lib/server/icons.ts';
import { hasBadges } from '#lib/server/badges.ts';
import { hasProjects } from '#lib/server/projects.ts';

export async function load() {
	const [settings, links, techStack, projects] = await Promise.all([
		getSettings(),
		listSocialLinks(),
		hasBadges(),
		hasProjects()
	]);
	return {
		settings,
		socialLinks: withIcons(links.filter((l) => l.visible)),
		// Sections with nothing in them aren't on the page, so the menu leaves them out too.
		filled: { techStack, projects },
		// The Send email button uses the email set in Profile.
		email: settings.profile.email
	};
}
