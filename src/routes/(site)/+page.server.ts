import { listBadges } from '#lib/server/badges.ts';
import { listProjects } from '#lib/server/projects.ts';
import { withIcons } from '#lib/server/icons.ts';
import { countVisit, detectSource } from '#lib/server/stats.ts';
import { siteHours } from '#lib/server/cal.ts';
import { clientIp } from '#lib/server/http.ts';
import { SLUG } from '#lib/sources.ts';

const BOT = /bot|crawl|spider|slurp|preview|monitor|curl|wget|lighthouse|headless|facebookexternalhit|whatsapp|embedly|vkshare|skypeuri/i;

export async function load({ request, getClientAddress, cookies, url }) {
	const ua = request.headers.get('user-agent') ?? '';
	// A short link like /wa leaves its name in a cookie for this first page view.
	const short = cookies.get('src');
	if (short) cookies.delete('src', { path: '/' });
	// Don't count bots, or the admin looking at their own site.
	if (ua && !BOT.test(ua) && !cookies.get('session')) {
		const source =
			short && SLUG.test(short)
				? `short:${short}`
				: detectSource(ua, request.headers.get('referer'), url.host);
		countVisit(clientIp(getClientAddress), ua, source).catch((err) =>
			console.error('visit count failed', err)
		);
	}
	const [badges, projects, hours] = await Promise.all([
		listBadges(),
		listProjects({ publishedOnly: true }),
		siteHours()
	]);
	return { badges: withIcons(badges), projects: withIcons(projects), hours };
}
