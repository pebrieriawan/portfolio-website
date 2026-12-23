import { getSettings } from '#lib/server/settings.ts';

export async function load() {
	const { profile, site } = await getSettings();
	return { profile, logoText: site.logoText, timeZone: site.timeZone };
}
