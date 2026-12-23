import { error } from '@sveltejs/kit';

/** Any other address shows the site's page not found, with the site's header and footer. */
export function load() {
	error(404, 'Page not found');
}
