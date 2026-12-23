/** A route and not a static file, because the sitemap line needs the site's own address. */
export function GET({ url }) {
	const body = `User-agent: *
Disallow: /admin
Disallow: /cv

Sitemap: ${url.origin}/sitemap.xml
`;
	return new Response(body, { headers: { 'content-type': 'text/plain', 'cache-control': 'max-age=3600' } });
}
