import { listProjects } from '#lib/server/projects.ts';
import { overviewDays, sourceCounts, sourceName, visitorsAllTime } from '#lib/server/stats.ts';
import { iconForName, listShortLinks } from '#lib/server/shortlinks.ts';
import { iconSvg, withIcons } from '#lib/server/icons.ts';
import { MAIN_APPS, SHORT_PRESETS } from '#lib/sources.ts';

const SITE_ICONS: Record<string, string> = {
	google: 'logos:google-icon',
	bing: 'logos:bing',
	duckduckgo: 'logos:duckduckgo',
	yahoo: 'logos:yahoo'
};

/** The logo for a source key: the app's, the short link's, a search engine's, or a globe. */
function sourceIcon(key: string, shortIcons: Map<string, string>): string {
	const [kind, id = ''] = key.split(':');
	if (kind === 'app') return MAIN_APPS.find((a) => a.id === id)?.icon ?? 'app:globe';
	if (kind === 'short') return shortIcons.get(id) ?? SHORT_PRESETS.find((p) => p.slug === id)?.icon ?? iconForName(id);
	if (kind === 'site') return SITE_ICONS[id] ?? 'app:globe';
	return 'app:globe';
}

export async function load({ url }) {
	// A year of days: the chart groups them into 7 days, 30 days or 52 weeks, and the
	// badges compare with the period before.
	const [days, { firstVisit, total }, shortLinks, projects, allTime] = await Promise.all([
		overviewDays(364),
		visitorsAllTime(),
		listShortLinks(),
		listProjects({ publishedOnly: true }),
		sourceCounts()
	]);

	const shortNames = new Map(shortLinks.map((l) => [l.slug, l.name]));
	const shortIcons = new Map(shortLinks.map((l) => [l.slug, l.icon]));
	// Names and logos for every source that has visits, plus the short links in Get link.
	const keys = new Set([...days.flatMap((d) => Object.keys(d.sources)), ...shortLinks.map((l) => `short:${l.slug}`)]);
	const sources = Object.fromEntries(
		[...keys].map((key) => {
			const icon = sourceIcon(key, shortIcons);
			return [key, { name: sourceName(key, shortNames), icon, iconSvg: iconSvg(icon) }];
		})
	);
	const visitsAllTime = new Map(allTime.map((s) => [s.source, s.count]));

	return {
		days,
		firstVisit,
		/** Every visitor since the first day, also from before the chart starts. */
		totalVisitors: total,
		sources,
		/** Short links in Get link, newest first: they show in Top sources even at 0 visits. */
		shortKeys: shortLinks.map((l) => `short:${l.slug}`),
		projects: withIcons(projects.map((p) => ({ id: p.id, title: p.title, icon: p.icon }))),
		tracking: {
			host: url.host,
			apps: withIcons(MAIN_APPS),
			presets: withIcons(SHORT_PRESETS),
			links: withIcons(shortLinks.map((l) => ({ ...l, visits: visitsAllTime.get(`short:${l.slug}`) ?? 0 })))
		}
	};
}
