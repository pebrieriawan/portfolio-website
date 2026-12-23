import { listProjects } from '#lib/server/projects.ts';
import { countCvDownload, countProjectClick } from '#lib/server/stats.ts';
import { clientIp, isVisitor } from '#lib/server/http.ts';

/**
 * A click on a project card (?project=3) or on Download CV (?cv), sent by the site with
 * sendBeacon. Always answers 204.
 */
export async function POST({ request, getClientAddress, cookies, url }) {
	if (isVisitor({ request, cookies })) {
		const ip = clientIp(getClientAddress);
		const ua = request.headers.get('user-agent') ?? '';
		await count(url.searchParams, ip, ua).catch((err) => console.error('click count failed', err));
	}
	return new Response(null, { status: 204 });
}

async function count(params: URLSearchParams, ip: string, ua: string) {
	if (params.has('cv')) return countCvDownload(ip, ua);
	const id = Number(params.get('project'));
	if (!Number.isInteger(id) || id <= 0) return;
	const published = await listProjects({ publishedOnly: true });
	if (published.some((p) => p.id === id)) await countProjectClick(id, ip, ua);
}
