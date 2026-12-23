import { countVisit, detectSource } from '#lib/server/stats.ts';
import { clientIp, isVisitor } from '#lib/server/http.ts';
import { SLUG } from '#lib/sources.ts';

/**
 * A visit, sent by the home page once it has been on screen for a moment (see track.ts).
 * Most bots only fetch the page, so they never get here. Always answers 204.
 */
export async function POST({ request, getClientAddress, cookies, url }) {
	const ua = request.headers.get('user-agent') ?? '';
	// A short link like /wa leaves its name in a cookie for this visit.
	const short = cookies.get('src');
	if (short) cookies.delete('src', { path: '/' });
	if (isVisitor({ request, cookies })) {
		const source =
			short && SLUG.test(short) ? `short:${short}` : detectSource(ua, url.searchParams.get('from'), url.host);
		await countVisit(clientIp(getClientAddress), ua, source).catch((err) =>
			console.error('visit count failed', err)
		);
	}
	return new Response(null, { status: 204 });
}
