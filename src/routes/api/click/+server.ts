import { listProjects } from '#lib/server/projects.ts';
import { countProjectClick } from '#lib/server/stats.ts';
import { clientIp, isVisitor } from '#lib/server/http.ts';

/** A click on a project card, sent by the site with sendBeacon. Always answers 204. */
export async function POST({ request, getClientAddress, cookies }) {
	const ua = request.headers.get('user-agent') ?? '';
	const id = Number(new URL(request.url).searchParams.get('project'));
	if (isVisitor({ request, cookies }) && Number.isInteger(id) && id > 0) {
		const published = await listProjects({ publishedOnly: true });
		if (published.some((p) => p.id === id)) {
			await countProjectClick(id, clientIp(getClientAddress), ua).catch((err) =>
				console.error('project click count failed', err)
			);
		}
	}
	return new Response(null, { status: 204 });
}
