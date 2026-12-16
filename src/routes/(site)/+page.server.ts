import { listBadges } from '#lib/server/badges.ts';
import { listProjects } from '#lib/server/projects.ts';
import { withIcons } from '#lib/server/icons.ts';
import { countVisit } from '#lib/server/stats.ts';

const BOT = /bot|crawl|spider|slurp|preview|monitor|curl|wget|lighthouse|headless/i;

export async function load({ request, getClientAddress, cookies }) {
	const ua = request.headers.get('user-agent') ?? '';
	// Don't count bots, or the admin looking at their own site.
	if (ua && !BOT.test(ua) && !cookies.get('session')) {
		countVisit(getClientAddress(), ua).catch((err) => console.error('visit count failed', err));
	}
	const [badges, projects] = await Promise.all([listBadges(), listProjects({ publishedOnly: true })]);
	return { badges: withIcons(badges), projects: withIcons(projects) };
}
