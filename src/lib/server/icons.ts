import { getIconData, iconToSVG, iconToHTML, replaceIDs } from '@iconify/utils';
import type { IconifyJSON } from '@iconify/types';
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };
import flatColorJson from '@iconify-json/flat-color-icons/icons.json' with { type: 'json' };

/**
 * Icons come from two open-source Iconify sets, the same ones used in the
 * Figma design: SVG Logos ("logos:") for tech badges and social links, and
 * Flat Color Icons ("fc:") for project icons. Uploads use "file:<id>".
 */
const sets: Record<string, IconifyJSON> = {
	logos: logosJson as IconifyJSON,
	fc: flatColorJson as IconifyJSON
};

export type IconSet = 'logos' | 'fc';

const cache = new Map<string, string | null>();

// Hex colors whose brightness is below this count as "black" and follow the text color.
function isDark(hex: string) {
	let h = hex.replace('#', '');
	if (h.length === 3) h = [...h].map((c) => c + c).join('');
	if (h.length !== 6) return false;
	const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.16;
}

function tintMonochrome(body: string) {
	const colors = [...body.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{3,6})"/g)].map((m) => m[1]);
	if (colors.length === 0) {
		// No color set at all means black by default: make it follow the text color.
		return body.includes('fill=') ? body : `<g fill="currentColor">${body}</g>`;
	}
	if (!colors.every(isDark)) return body;
	return body.replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, '$1="currentColor"');
}

/** SVG markup for an icon reference, or null for uploads and unknown icons. */
export function iconSvg(ref: string | null | undefined): string | null {
	if (!ref) return null;
	if (cache.has(ref)) return cache.get(ref)!;
	const [prefix, name] = ref.split(':');
	const set = sets[prefix];
	const data = set && name ? getIconData(set, name) : null;
	let svg: string | null = null;
	if (data) {
		const rendered = iconToSVG(data, { height: '100%', width: '100%' });
		const body = replaceIDs(prefix === 'logos' ? tintMonochrome(rendered.body) : rendered.body);
		svg = iconToHTML(body, { ...rendered.attributes, 'aria-hidden': 'true', focusable: 'false' });
	}
	cache.set(ref, svg);
	return svg;
}

export function iconExists(ref: string) {
	if (ref.startsWith('file:')) return true;
	return iconSvg(ref) !== null;
}

/** Adds the rendered SVG of each item's icon, for sending to the page. */
export function withIcons<T extends { icon: string }>(items: T[]): (T & { iconSvg: string | null })[] {
	return items.map((item) => ({ ...item, iconSvg: iconSvg(item.icon) }));
}

/** "c-plusplus" -> "C Plusplus", "github-icon" -> "GitHub". */
const knownLabels: Record<string, string> = {
	'c-plusplus': 'C++',
	'css-3': 'CSS',
	'html-5': 'HTML',
	github: 'GitHub',
	javascript: 'JavaScript',
	typescript: 'TypeScript',
	mysql: 'MySQL',
	php: 'PHP',
	nodejs: 'Node.js',
	postgresql: 'PostgreSQL',
	mongodb: 'MongoDB',
	graphql: 'GraphQL',
	linkedin: 'LinkedIn',
	'google-gmail': 'Gmail',
	'linux-tux': 'Linux',
	'c-sharp': 'C#',
	stackoverflow: 'Stack Overflow',
	youtube: 'YouTube',
	tiktok: 'TikTok',
	whatsapp: 'WhatsApp'
};

export function iconLabel(name: string) {
	const base = name.replace(/-(icon|wordmark)$/, '');
	if (knownLabels[base]) return knownLabels[base];
	return base
		.split('-')
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join(' ');
}

function allNames(set: IconSet) {
	const s = sets[set];
	return [...Object.keys(s.icons), ...Object.keys(s.aliases ?? {})];
}

export function iconCount(set: IconSet) {
	return Object.keys(sets[set].icons).length;
}

export interface IconResult {
	ref: string;
	name: string;
	label: string;
	svg: string;
}

export function searchIcons(set: IconSet, query: string, limit = 60): { total: number; results: IconResult[] } {
	const q = query.trim().toLowerCase().replace(/\s+/g, '-');
	let names = allNames(set).filter((n) => !q || n.includes(q) || iconLabel(n).toLowerCase().includes(query.trim().toLowerCase()));
	if (set === 'logos') {
		// Prefer the square "-icon" variant when both exist, hide wordmarks.
		const nameSet = new Set(names);
		names = names.filter((n) => !n.endsWith('-wordmark') && !(nameSet.has(`${n}-icon`) && !n.endsWith('-icon')));
	}
	names.sort((a, b) => {
		const score = (n: string) => (n === q || n === `${q}-icon` ? 0 : n.startsWith(q) ? 1 : 2);
		return score(a) - score(b) || a.localeCompare(b);
	});
	const total = names.length;
	const results = names.slice(0, limit).map((name) => {
		const ref = `${set}:${name}`;
		return { ref, name, label: iconLabel(name), svg: iconSvg(ref)! };
	});
	return { total, results };
}
