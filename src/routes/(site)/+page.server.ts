import { listBadges } from '#lib/server/badges.ts';
import { listProjects } from '#lib/server/projects.ts';
import { withIcons } from '#lib/server/icons.ts';
import { countVisit, detectSource } from '#lib/server/stats.ts';
import { clientIp } from '#lib/server/http.ts';

const BOT = /bot|crawl|spider|slurp|preview|monitor|curl|wget|lighthouse|headless|facebookexternalhit|whatsapp|embedly|vkshare|skypeuri/i;

export async function load({ request, getClientAddress, cookies, url }) {
	const ua = request.headers.get('user-agent') ?? '';
	// Don't count bots, or the admin looking at their own site.
	if (ua && !BOT.test(ua) && !cookies.get('session')) {
		const source = detectSource(ua, request.headers.get('referer'), url.host);
		countVisit(clientIp(getClientAddress), ua, source).catch((err) =>
			console.error('visit count failed', err)
		);
	}
	const [badges, projects] = await Promise.all([
		listBadges(),
		listProjects({ publishedOnly: true })
	]);
	return { badges: withIcons(badges), projects: withIcons(projects) };
}
