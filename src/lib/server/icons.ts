import { getIconData, iconToSVG, iconToHTML, replaceIDs } from '@iconify/utils';
import type { IconifyJSON } from '@iconify/types';
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };
import flatColorJson from '@iconify-json/flat-color-icons/icons.json' with { type: 'json' };

const letter = (bg: string, ch: string) =>
	`<rect width="24" height="24" rx="5" fill="${bg}"/><text x="12" y="16.5" fill="#fff" font-family="ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="700" text-anchor="middle">${ch}</text>`;
const stroke = (d: string) =>
	`<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;

/** Marks the two icon sets don't have: places for short links, and plain glyphs. */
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
		globe: {
			body: stroke('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>')
		},
		folder: {
			body: stroke(
				'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'
			)
		},
		mail: {
			body: stroke('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>')
		},
		// The colored mark. SVG Logos only has a black one.
		instagram: {
			width: 16,
			height: 16,
			body: '<defs><radialGradient id="ig-a" cx="0" cy="0" r="1" gradientTransform="matrix(0 -15.8572 14.7484 0 4.25 17.2323)" gradientUnits="userSpaceOnUse"><stop offset=".1" stop-color="#fd5"/><stop offset=".5" stop-color="#ff543e"/><stop offset="1" stop-color="#c837ab"/></radialGradient><radialGradient id="ig-b" cx="0" cy="0" r="1" gradientTransform="translate(-2.68 1.1526) rotate(78.68) scale(7.08825 29.218)" gradientUnits="userSpaceOnUse"><stop offset=".128" stop-color="#3771c8"/><stop offset="1" stop-color="#60f" stop-opacity="0"/></radialGradient></defs><rect width="16" height="16" rx="3.75" fill="url(#ig-a)"/><rect width="16" height="16" rx="3.75" fill="url(#ig-b)"/><g fill="none" stroke="#fff" stroke-width="1.13"><rect x="2.31" y="2.31" width="11.38" height="11.38" rx="3.2"/><circle cx="8" cy="8" r="2.65"/></g><circle cx="11.34" cy="4.66" r=".75" fill="#fff"/>'
		},
		behance: {
			width: 20,
			height: 20,
			body: '<defs><linearGradient id="be-a" x1="10" x2="10" y1=".34" y2="19.66" gradientUnits="userSpaceOnUse"><stop stop-color="#005cff"/><stop offset="1" stop-color="#0047ad"/></linearGradient></defs><rect x=".34" y=".34" width="19.32" height="19.32" rx="2.28" fill="url(#be-a)"/><path fill="#fff" d="M8.22344 9.41874C8.22344 9.41874 9.86406 9.29686 9.86406 7.37343C9.86406 5.44999 8.52188 4.51093 6.82188 4.51093H1.22813V15.2609H6.82188C6.82188 15.2609 10.2359 15.3687 10.2359 12.0875C10.2359 12.0875 10.3859 9.41874 8.22344 9.41874ZM3.69219 6.42186H6.81719C6.81719 6.42186 7.57813 6.42186 7.57813 7.54061C7.57813 8.65936 7.13125 8.82186 6.62344 8.82186H3.69375L3.69219 6.42186ZM6.67656 13.35H3.69375V10.4781H6.81875C6.81875 10.4781 7.95156 10.4625 7.95156 11.9547C7.95469 13.1969 7.12656 13.3375 6.67813 13.35H6.67656ZM14.7906 7.24686C10.6563 7.24686 10.6609 11.3765 10.6609 11.3765C10.6609 11.3765 10.3766 15.4859 14.7906 15.4859C14.7906 15.4859 18.4688 15.6953 18.4688 12.6281H16.5781C16.5781 12.6281 16.6406 13.7844 14.8594 13.7844C14.8594 13.7844 12.9672 13.9109 12.9672 11.9094H18.5375C18.5375 11.9094 19.1422 7.24686 14.7906 7.24686ZM16.4719 10.4781H12.9406C12.9406 10.4781 13.1719 8.82186 14.8328 8.82186C16.4938 8.82186 16.4719 10.4781 16.4719 10.4781ZM12.4781 5.1453H16.9125V6.46874H12.4781V5.1453Z"/>'
		},
		dev: {
			width: 20,
			height: 20,
			body: '<path fill="#00c9db" d="M17.7234 13.9969H10.9805C10.9048 13.9969 10.7532 13.9969 10.6774 14.0726L5.60141 18.088C5.52563 18.1638 5.52563 18.2396 5.60141 18.3153C5.60141 18.3911 5.67719 18.3911 5.75297 18.3911H17.7991C19.0113 18.3911 20.072 17.3303 19.9963 16.0425C19.9205 14.8303 18.8598 13.9968 17.7234 13.9968"/><path fill="#0d55ff" d="M12.2223 9.76705C12.1465 9.16095 11.8435 8.55486 11.3889 8.17603L3.5854 1.96353C2.60048 1.20587 1.23681 1.35744 0.479154 2.34236C-0.278502 3.32728 -0.12694 4.69095 0.857982 5.44861L6.54009 9.99431L0.857982 14.54C-0.12694 15.2977 -0.278502 16.6614 0.479154 17.6463C1.23681 18.6312 2.60048 18.7827 3.5854 18.0252L11.3889 11.6611C11.9192 11.2065 12.2223 10.6004 12.2223 9.91853V9.76705Z"/><circle cx="17.8" cy="16.19" r="2.197" fill="#7000f2"/>'
		},
		leetcode: {
			width: 20,
			height: 20,
			body: '<path fill="#b3b1b0" d="M18.368 11.9622C18.368 11.3439 17.898 10.8406 17.318 10.8406H8.9311C8.3511 10.8406 7.8811 11.3439 7.8811 11.9622C7.8811 12.5806 8.35017 13.0841 8.9311 13.0841H17.318C17.898 13.0849 18.368 12.5814 18.368 11.9622Z"/><path fill="#e7a41f" d="M2.93596 15.1556L6.53018 18.79C7.34112 19.6058 8.4619 20 9.6994 20C10.9369 20 12.0578 19.5734 12.8703 18.755L15.0271 16.5573C15.4521 16.1291 15.4371 15.4198 14.9946 14.9741C14.5521 14.5281 13.8488 14.5131 13.4246 14.9416L11.1946 17.1141C10.8094 17.5031 10.2761 17.6656 9.6869 17.6656C9.09768 17.6656 8.56518 17.5031 8.17862 17.1141L4.59674 13.4781C4.21081 13.0891 4.01674 12.5198 4.01674 11.9256C4.01674 11.3314 4.21096 10.7947 4.59674 10.4056L8.16768 6.75546C8.55362 6.3664 9.09768 6.21796 9.68612 6.21796C10.2746 6.21796 10.8078 6.38046 11.1936 6.76953L13.4238 8.9414C13.8488 9.37046 14.5521 9.35546 14.9946 8.90968C15.4371 8.46296 15.4521 7.75374 15.0271 7.32531L12.8703 5.1289C12.322 4.58102 11.6316 4.19713 10.8769 4.02046L10.8488 4.01468L12.8878 1.92874C13.3144 1.50046 13.2996 0.790463 12.8571 0.344526C12.4146 -0.101412 11.7102 -0.115631 11.2844 0.312807L2.93596 8.72968C2.12502 9.54796 1.70081 10.6772 1.70081 11.9256C1.70081 13.1741 2.12502 14.3391 2.93596 15.1556Z"/><path fill="currentColor" d="M6.79689 19.0116C6.65172 18.9304 6.51873 18.8292 6.40189 18.7108C5.29595 17.5999 4.18517 16.4941 3.08174 15.3799C1.42424 13.7064 1.1633 11.2656 2.42674 9.2797C2.62861 8.97614 2.86308 8.69556 3.12595 8.44298L11.1453 0.407042C11.6661 -0.114833 12.3938 -0.136395 12.8778 0.351105C13.3445 0.820323 13.3169 1.5636 12.8128 2.07282C12.172 2.71954 11.5303 3.36454 10.8886 4.01032C10.8544 4.11204 10.7719 4.17704 10.7011 4.24954C9.98189 4.97954 9.24267 5.69048 8.53361 6.43126C8.44111 6.52798 8.31517 6.58626 8.22361 6.68548C7.03767 7.87142 5.83767 9.04392 4.66845 10.2455C3.72252 11.2181 3.75439 12.6939 4.72517 13.6849C5.81517 14.7981 6.92439 15.8933 8.02611 16.9966C8.08189 17.0524 8.13939 17.1066 8.19611 17.1616C8.58611 17.4141 8.59111 18.2033 8.34861 18.5541C8.08111 18.9416 7.73189 19.1791 7.23767 19.1608C7.07189 19.1558 6.93517 19.0892 6.79689 19.0116Z"/>'
		},
		glints: { body: letter('#ec272b', 'g') },
		jobstreet: { body: letter('#0d3880', 'j') },
		kalibrr: { body: letter('#1f5bd7', 'k') },
		// From Simple Icons (CC0). The white shape keeps LINE's letters white in dark mode.
		line: { body: '<path fill="#fff" d="M4 7h16v7H4z"/><path fill="#06c755" d="M19.365 9.863a.631.631 0 0 1 0 1.261H17.61v1.125h1.755a.63.63 0 1 1 0 1.259h-2.386a.63.63 0 0 1-.627-.629V8.108c0-.345.282-.63.63-.63h2.386a.63.63 0 0 1-.003 1.26H17.61v1.125zm-3.855 3.016a.63.63 0 0 1-.631.627a.62.62 0 0 1-.51-.25l-2.443-3.317v2.94a.63.63 0 0 1-1.257 0V8.108a.627.627 0 0 1 .624-.628c.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63c.345 0 .63.285.63.63zm-5.741 0a.63.63 0 0 1-.631.629a.63.63 0 0 1-.627-.629V8.108c0-.345.282-.63.63-.63c.346 0 .628.285.628.63zm-2.466.629H4.917a.634.634 0 0 1-.63-.629V8.108c0-.345.285-.63.63-.63c.348 0 .63.285.63.63v4.141h1.756a.63.63 0 0 1 0 1.259M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608c.391.082.923.258 1.058.59c.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645c1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>' },
		indeed: { body: '<path style="fill: var(--logo-indeed)" d="M11.566 21.563v-8.762c.255.023.5.035.758.035c1.223 0 2.374-.32 3.35-.893v9.618c0 .822-.195 1.429-.575 1.834c-.378.403-.88.605-1.491.605c-.6 0-1.077-.202-1.468-.618c-.378-.403-.574-1.01-.574-1.819M11.589.566c2.545-.893 5.442-.845 7.619.987c.405.369.867.833 1.051 1.38c.22.692-.77-.073-.906-.167c-.71-.453-1.418-.833-2.212-1.094C12.86.387 8.812 2.709 6.295 6.315c-1.052 1.594-1.737 3.272-2.3 5.117c-.06.202-.109.465-.22.642c-.112.203-.048-.546-.048-.57c.084-.763.244-1.5.441-2.237C5.33 5.337 7.897 2.066 11.59.566m4.928 7.059a3.02 3.02 0 1 1-6.04 0a3.02 3.02 0 1 1 6.04 0"/>' },
		linktree: { body: '<path fill="#28bd44" d="m13.736 5.853l4.005-4.117l2.325 2.38l-4.2 4.005h5.908v3.305h-5.937l4.229 4.108l-2.325 2.334l-5.74-5.769l-5.741 5.769l-2.325-2.325l4.229-4.108H2.226V8.121h5.909l-4.2-4.004l2.324-2.381l4.005 4.117V0h3.472zm-3.472 10.306h3.472V24h-3.472z"/>' },
		upwork: { body: '<path fill="#14a800" d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076l.008-.042c.207-1.143.849-3.06 2.839-3.06a2.705 2.705 0 0 1 2.703 2.703a2.707 2.707 0 0 1-2.704 2.702m0-8.14c-2.539 0-4.51 1.649-5.31 4.366c-1.22-1.834-2.148-4.036-2.687-5.892H7.828v7.112a2.55 2.55 0 0 1-2.547 2.548a2.55 2.55 0 0 1-2.545-2.548V3.492H0v7.112c0 2.914 2.37 5.303 5.281 5.303c2.913 0 5.283-2.389 5.283-5.303v-1.19c.529 1.107 1.182 2.229 1.974 3.221l-1.673 7.873h2.797l1.213-5.71c1.063.679 2.285 1.109 3.686 1.109c3 0 5.439-2.452 5.439-5.45c0-3-2.439-5.439-5.439-5.439"/>' },
		kaggle: {
			body: '<g fill="#20beff"><path d="M6 2h3.3v20H6z"/><path d="m9.4 12.6 7.2-8.1h4.2l-7.4 8.3z"/><path d="m13.2 11.7 7.8 10.3h-4.2l-6.9-9.1z"/></g>'
		}
	}
};

/**
 * Two open-source Iconify sets: SVG Logos ("logos:") for tech badges and social links, and
 * Flat Color Icons ("fc:") for project icons. Marks they don't have use "app:", uploads use
 * "file:<id>", and names without a logo use "letter:<first letter>".
 */
const sets: Record<string, IconifyJSON> = {
	logos: logosJson as IconifyJSON,
	fc: flatColorJson as IconifyJSON,
	app: appJson
};

export type IconSet = 'logos' | 'fc';

/** Rendered icons by reference. They come from the bundled sets, so they never change. */
const cache = new Map<string, string | null>();

/** Whether a color is close enough to black to disappear in dark mode. */
function isDark(hex: string) {
	let h = hex.replace('#', '');
	if (h.length === 3) h = [...h].map((c) => c + c).join('');
	if (h.length !== 6) return false;
	const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.16;
}

/** Makes an all-black logo follow the text color. Logos with any other color stay as they are. */
function tintMonochrome(body: string) {
	const colors = [...body.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{3,6})"/g)].map((m) => m[1]);
	if (colors.length === 0) {
		// SVG shapes without a color are black.
		return body.includes('fill=') ? body : `<g fill="currentColor">${body}</g>`;
	}
	if (!colors.every(isDark)) return body;
	return body.replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, '$1="currentColor"');
}

/** The MySQL dolphin is too dark a blue for dark mode, so it takes its color from app.css. */
function tintMysql(body: string) {
	return body.replaceAll('fill="#00546b"', 'style="fill: var(--logo-mysql)"');
}

/** SVG markup for an icon reference, or null for uploads and unknown icons. */
export function iconSvg(ref: string | null | undefined): string | null {
	if (!ref) return null;
	if (cache.has(ref)) return cache.get(ref)!;
	const [prefix, name] = (ref === 'logos:instagram-icon' ? 'app:instagram' : ref).split(':');
	const set = sets[prefix];
	const data =
		prefix === 'letter' && /^[a-z0-9]$/.test(name)
			? { width: 24, height: 24, body: letter('#52525b', name.toUpperCase()) }
			: set && name
				? getIconData(set, name)
				: null;
	let svg: string | null = null;
	if (data) {
		const rendered = iconToSVG(data, { height: '100%', width: '100%' });
		const body = replaceIDs(
			ref === 'logos:mysql-icon' ? tintMysql(rendered.body) : prefix === 'logos' ? tintMonochrome(rendered.body) : rendered.body
		);
		svg = iconToHTML(body, { ...rendered.attributes, 'aria-hidden': 'true', focusable: 'false' });
	}
	cache.set(ref, svg);
	return svg;
}

/** An uploaded icon always counts here. Use getFileMeta() to see if its file is there. */
export function iconExists(ref: string) {
	if (ref.startsWith('file:')) return true;
	return iconSvg(ref) !== null;
}

/** A logo that is a long word. It gets too small to read at icon size. */
export function isWordmark(ref: string) {
	const [prefix, name] = ref.split(':');
	const data = sets[prefix] ? getIconData(sets[prefix], name) : null;
	return !!data && (data.width ?? 16) / (data.height ?? 16) > 2;
}

/** Adds the rendered SVG of each item's icon, for sending to the page. */
export function withIcons<T extends { icon: string }>(items: T[]): (T & { iconSvg: string | null })[] {
	return items.map((item) => ({ ...item, iconSvg: iconSvg(item.icon) }));
}

/** Names that don't follow from the file name. iconLabel() works out the rest. */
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
	whatsapp: 'WhatsApp',
	aws: 'AWS',
	codeigniter: 'CodeIgniter',
	d3: 'D3.js',
	dotnet: '.NET',
	fastapi: 'FastAPI',
	'github-actions': 'GitHub Actions',
	gitlab: 'GitLab',
	jquery: 'jQuery',
	mariadb: 'MariaDB',
	nestjs: 'NestJS',
	nextjs: 'Next.js',
	npm: 'npm',
	pnpm: 'pnpm',
	sqlite: 'SQLite',
	tailwindcss: 'Tailwind CSS',
	threejs: 'Three.js',
	'visual-studio-code': 'VS Code',
	vitejs: 'Vite',
	vue: 'Vue.js',
	wordpress: 'WordPress'
};

/** Other names people type for a logo. */
const nicknames: Record<string, string> = {
	golang: 'go',
	expressjs: 'express',
	reactjs: 'react',
	angularjs: 'angular',
	nuxtjs: 'nuxt',
	k8s: 'kubernetes'
};

/** Dots, spaces and hyphens don't count in a search: "next.js" finds "nextjs". */
const compact = (text: string) => text.toLowerCase().replace(/[\s._-]+/g, '');

/** The name shown for a logo: "github-icon" -> "GitHub", "material-ui" -> "Material Ui". */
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

/** Finds icons by name, best match first. `total` also counts the ones past the limit. */
export function searchIcons(set: IconSet, query: string, limit = 60): { total: number; results: IconResult[] } {
	const typed = compact(query);
	const q = nicknames[typed] ?? typed;
	let names = allNames(set).filter((n) => !q || compact(n).includes(q) || compact(iconLabel(n)).includes(q));
	if (set === 'logos') {
		// Only the square "-icon" version when a logo has both, and no wordmarks.
		const nameSet = new Set(names);
		names = names.filter((n) => !n.endsWith('-wordmark') && !(nameSet.has(`${n}-icon`) && !n.endsWith('-icon')));
	}
	names.sort((a, b) => {
		const score = (n: string) => {
			const names = [compact(n.replace(/-icon$/, '')), compact(iconLabel(n))];
			return names.includes(q) ? 0 : names.some((name) => name.startsWith(q)) ? 1 : 2;
		};
		return score(a) - score(b) || a.localeCompare(b);
	});
	const total = names.length;
	const results = names.slice(0, limit).map((name) => {
		const ref = `${set}:${name}`;
		return { ref, name, label: iconLabel(name), svg: iconSvg(ref)! };
	});
	return { total, results };
}
