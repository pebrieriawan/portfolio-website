import { countProjects, recentProjects } from '#lib/server/projects.ts';
import { listBadges } from '#lib/server/badges.ts';
import { listSocialLinks } from '#lib/server/social.ts';
import { getStats } from '#lib/server/stats.ts';
import { withIcons } from '#lib/server/icons.ts';

export async function load() {
	const [projects, badges, links, stats, recent] = await Promise.all([
		countProjects(),
		listBadges(),
		listSocialLinks(),
		getStats(),
		recentProjects(4)
	]);
	return {
		counts: { projects, badges: badges.length, links: links.length, ...stats },
		recent: withIcons(recent)
	};
}
