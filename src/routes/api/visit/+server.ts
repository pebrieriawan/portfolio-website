import { countVisit, detectSource } from '#lib/server/stats.ts';
import { clientIp, isVisitor } from '#lib/server/http.ts';

/**
 * A visit, sent by the home page once it has been on screen for a moment (see track.ts).
 * Most bots only fetch the page, so they never get here. Always answers 204.
 */
export async function POST({ request, getClientAddress, cookies, url }) {
	const ua = request.headers.get('user-agent') ?? '';
	if (isVisitor({ request, cookies })) {
		const source = detectSource(ua, url.searchParams.get('from'), url.host);
		await countVisit(clientIp(getClientAddress), ua, source).catch((err) =>
			console.error('visit count failed', err)
		);
	}
	return new Response(null, { status: 204 });
}
