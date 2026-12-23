import { error, redirect } from '@sveltejs/kit';
import { findShortLink } from '#lib/server/shortlinks.ts';
import { SLUG } from '#lib/sources.ts';

/**
 * Short links like /cv or /wa. They open the home page, and the visit is
 * counted for that link. A short-lived cookie carries the source, so the
 * address stays clean. Anything else shows the site's page not found.
 */
export async function load({ params, cookies, url }) {
	const slug = params.slug.toLowerCase();
	const link = SLUG.test(slug) ? await findShortLink(slug) : null;
	if (!link) error(404, 'Page not found');
	cookies.set('src', link.slug, {
		path: '/',
		maxAge: 600,
		httpOnly: true,
		sameSite: 'lax',
		secure: url.protocol === 'https:'
	});
	redirect(302, '/');
}
