import { error, json } from '@sveltejs/kit';
import { addShortLink } from '#lib/server/shortlinks.ts';
import { iconSvg } from '#lib/server/icons.ts';

/** Makes a short link: { "name": "WhatsApp" }. */
export async function POST({ request }) {
	const body = (await request.json().catch(() => null)) as {
		name?: unknown;
	} | null;
	const link = await addShortLink(String(body?.name ?? ''));
	if (typeof link === 'string') error(400, link);
	return json({ ...link, iconSvg: iconSvg(link.icon), visits: 0 });
}
