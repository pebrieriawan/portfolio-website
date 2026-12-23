import { error } from '@sveltejs/kit';

/** Any other admin address shows the admin's page not found, with the sidebar and top bar. */
export function load() {
	error(404, 'Page not found');
}
