import { countProjects } from '#lib/server/projects.ts';
import { listBadges } from '#lib/server/badges.ts';
import { listSocialLinks } from '#lib/server/social.ts';
import { dailyCounts, getStats, sourceCounts, sourceName } from '#lib/server/stats.ts';
import { listShortLinks } from '#lib/server/shortlinks.ts';
import { withIcons } from '#lib/server/icons.ts';
import { MAIN_APPS, SHORT_PRESETS } from '#lib/sources.ts';

export async function load({ url }) {
	// A year of days: the Visits card groups them into 7 days, 30 days or 52 weeks.
	const days = await dailyCounts(364);
	const [projects, badges, links, stats, shortLinks, recentSources, allSources] =
		await Promise.all([
			countProjects(),
			listBadges(),
			listSocialLinks(),
			getStats(),
			listShortLinks(),
			sourceCounts(days[days.length - 30].day),
			sourceCounts()
		]);

	const shortNames = new Map(shortLinks.map((l) => [l.slug, l.name]));
	const total = recentSources.reduce((sum, s) => sum + s.count, 0);
	const sources = recentSources.slice(0, 6).map((s) => ({
		name: sourceName(s.source, shortNames),
		count: s.count,
		percent: total ? Math.round((s.count / total) * 100) : 0
	}));
	const visits = new Map(allSources.map((s) => [s.source, s.count]));

	return {
		counts: { projects, badges: badges.length, links: links.length, ...stats },
		days,
		sources,
		tracking: {
			host: url.host,
			apps: withIcons(MAIN_APPS),
			presets: withIcons(SHORT_PRESETS),
			links: withIcons(
				shortLinks.map((l) => ({ ...l, visits: visits.get(`short:${l.slug}`) ?? 0 }))
			)
		}
	};
}
