import { getSettings } from '#lib/server/settings.ts';

export async function load() {
	const { profile } = await getSettings();
	return { profile };
}
