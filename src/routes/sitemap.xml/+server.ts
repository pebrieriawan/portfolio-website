export function GET({ url }) {
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<url><loc>${url.origin}/</loc><changefreq>weekly</changefreq></url>
</urlset>`;
	return new Response(body, { headers: { 'content-type': 'application/xml', 'cache-control': 'max-age=3600' } });
}
