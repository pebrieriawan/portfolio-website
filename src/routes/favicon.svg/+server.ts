import { getSettings } from '#lib/server/settings.ts';
import { faviconSvg } from '#lib/server/favicon.ts';

export async function GET() {
	const { theme } = await getSettings();
	return new Response(faviconSvg(theme), {
		headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=300' }
	});
}
