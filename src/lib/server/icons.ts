import { getIconData, iconToSVG, iconToHTML, replaceIDs } from '@iconify/utils';
import type { IconifyJSON } from '@iconify/types';
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };
import flatColorJson from '@iconify-json/flat-color-icons/icons.json' with { type: 'json' };

const letter = (bg: string, ch: string) =>
	`<rect width="24" height="24" rx="5" fill="${bg}"/><text x="12" y="16.5" fill="#fff" font-family="ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="700" text-anchor="middle">${ch}</text>`;
const stroke = (d: string) =>
	`<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;

/** A few marks the two sets don't have: tracking link sources and plain glyphs. */
const appJson: IconifyJSON = {
	prefix: 'app',
	width: 24,
	height: 24,
	icons: {
		'file-text': {
			body: stroke(
				'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8m8 4H8m8 4H8"/>'
			)
		},
		link: {
			body: stroke(
				'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'
			)
		},
		mail: {
			body: stroke('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>')
		},
		glints: { body: letter('#ec272b', 'g') },
		jobstreet: { body: letter('#0d3880', 'j') },
		kalibrr: { body: letter('#1f5bd7', 'k') },
		kaggle: {
			body: '<g fill="#20beff"><path d="M6 2h3.3v20H6z"/><path d="m9.4 12.6 7.2-8.1h4.2l-7.4 8.3z"/><path d="m13.2 11.7 7.8 10.3h-4.2l-6.9-9.1z"/></g>'
		}
	}
};

/**
 * Icons come from two open-source Iconify sets, the same ones used in the
 * Figma design: SVG Logos ("logos:") for tech badges and social links, and
 * Flat Color Icons ("fc:") for project icons. Uploads use "file:<id>".
 * Tracking link sources the sets don't have use "app:".
 */
const sets: Record<string, IconifyJSON> = {
	logos: logosJson as IconifyJSON,
	fc: flatColorJson as IconifyJSON,
	app: appJson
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
