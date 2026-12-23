import { listBadges } from '#lib/server/badges.ts';
import { listProjects } from '#lib/server/projects.ts';
import { withIcons } from '#lib/server/icons.ts';
import { siteHours } from '#lib/server/cal.ts';

export async function load() {
	const [badges, projects, hours] = await Promise.all([
		listBadges(),
		listProjects({ publishedOnly: true }),
		siteHours()
	]);
	return { badges: withIcons(badges), projects: withIcons(projects), hours };
}
