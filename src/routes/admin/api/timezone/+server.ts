import { error, json } from '@sveltejs/kit';
import { getSettings, saveSettings } from '#lib/server/settings.ts';
import { isZone } from '#lib/timezones.ts';

/** The dashboard sends the time zone of the device it runs on, so dates and
 * the visits chart follow where you are without a setting. */
export async function POST({ request }) {
	const body = (await request.json().catch(() => null)) as { timeZone?: unknown } | null;
	const tz = String(body?.timeZone ?? '');
	if (!isZone(tz)) error(400, 'Unknown time zone.');
	const { site } = await getSettings();
	if (site.timeZone !== tz) await saveSettings('site', { ...site, timeZone: tz });
	return json({ ok: true, changed: site.timeZone !== tz });
}
