import { listBadges } from '#lib/server/badges.ts';
import { listProjects } from '#lib/server/projects.ts';
import { withIcons } from '#lib/server/icons.ts';

export async function load() {
	const [badges, projects] = await Promise.all([
		listBadges(),
		listProjects({ publishedOnly: true })
	]);
	return { badges: withIcons(badges), projects: withIcons(projects) };
}
