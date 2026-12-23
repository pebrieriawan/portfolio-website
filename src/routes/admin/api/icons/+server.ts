import { json } from '@sveltejs/kit';
import { searchIcons, type IconSet } from '#lib/server/icons.ts';

/** Searches icons: ?set=logos or fc, &q= and &limit= (60 when left out, 120 at most). */
export function GET({ url }) {
	const set: IconSet = url.searchParams.get('set') === 'logos' ? 'logos' : 'fc';
	const q = (url.searchParams.get('q') ?? '').slice(0, 60);
	const limit = Math.min(Number(url.searchParams.get('limit')) || 60, 120);
	return json(searchIcons(set, q, limit));
}
