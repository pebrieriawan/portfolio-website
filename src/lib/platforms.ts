/** Platforms offered in "Add a link", in the order shown (alphabetical, Website last). */
export interface Platform {
	id: string;
	name: string;
	icon: string;
	/** What the link starts with; the user adds their name after it. */
	prefix: string;
}

export const PLATFORMS: Platform[] = [
	{ id: 'behance', name: 'Behance', icon: 'logos:behance', prefix: 'https://www.behance.net/' },
	{ id: 'devto', name: 'Dev.to', icon: 'logos:dev', prefix: 'https://dev.to/' },
	{ id: 'discord', name: 'Discord', icon: 'logos:discord-icon', prefix: 'https://discord.gg/' },
	{ id: 'dribbble', name: 'Dribbble', icon: 'logos:dribbble-icon', prefix: 'https://dribbble.com/' },
	{ id: 'email', name: 'Email', icon: 'logos:google-gmail', prefix: 'mailto:' },
	{ id: 'facebook', name: 'Facebook', icon: 'logos:facebook', prefix: 'https://www.facebook.com/' },
	{ id: 'github', name: 'GitHub', icon: 'logos:github-icon', prefix: 'https://github.com/' },
	{ id: 'gitlab', name: 'GitLab', icon: 'logos:gitlab', prefix: 'https://gitlab.com/' },
	{ id: 'instagram', name: 'Instagram', icon: 'logos:instagram-icon', prefix: 'https://www.instagram.com/' },
	{ id: 'kaggle', name: 'Kaggle', icon: 'fc:bar-chart', prefix: 'https://www.kaggle.com/' },
	{ id: 'leetcode', name: 'LeetCode', icon: 'fc:command-line', prefix: 'https://leetcode.com/u/' },
	{ id: 'linkedin', name: 'LinkedIn', icon: 'logos:linkedin-icon', prefix: 'https://www.linkedin.com/in/' },
	{ id: 'medium', name: 'Medium', icon: 'logos:medium-icon', prefix: 'https://medium.com/@' },
	{ id: 'stackoverflow', name: 'Stack Overflow', icon: 'logos:stackoverflow-icon', prefix: 'https://stackoverflow.com/users/' },
	{ id: 'telegram', name: 'Telegram', icon: 'logos:telegram', prefix: 'https://t.me/' },
	{ id: 'threads', name: 'Threads', icon: 'logos:threads', prefix: 'https://www.threads.net/@' },
	{ id: 'tiktok', name: 'TikTok', icon: 'logos:tiktok-icon', prefix: 'https://www.tiktok.com/@' },
	{ id: 'whatsapp', name: 'WhatsApp', icon: 'logos:whatsapp-icon', prefix: 'https://wa.me/' },
	{ id: 'x', name: 'X', icon: 'logos:x', prefix: 'https://x.com/' },
	{ id: 'youtube', name: 'YouTube', icon: 'logos:youtube-icon', prefix: 'https://www.youtube.com/@' },
	{ id: 'website', name: 'Website', icon: 'fc:globe', prefix: 'https://' }
];

export const CUSTOM: Platform = {
	id: 'custom',
	name: 'Custom link',
	icon: 'app:link',
	prefix: 'https://'
};

// Logos that belong to a platform in the Type list (plus their obvious other names),
// so they aren't offered as a Custom link icon.
const PLATFORM_LOGOS = new Set([
	...PLATFORMS.map((p) => p.icon.split(':')[1].replace(/-icon$/, '')),
	...PLATFORMS.map((p) => p.id),
	'gmail',
	'google-gmail',
	'twitter'
]);
// Their variants too, like "google-gmail-2020", "github-octocat" or "whatsapp-monochrome-icon".
// Short names (x, dev) are left out here, so "x-ai" or "web-dev" still show.
const PLATFORM_FAMILIES = [...PLATFORM_LOGOS].filter((n) => n.length >= 4);

/** True when an icon is the logo of a platform that has its own Type. */
export function isPlatformLogo(ref: string) {
	const [set, name = ''] = ref.split(':');
	if (set !== 'logos') return PLATFORMS.some((p) => p.icon === ref);
	const base = name.replace(/-(icon|wordmark)$/, '');
	return PLATFORM_LOGOS.has(base) || PLATFORM_FAMILIES.some((f) => base.startsWith(`${f}-`));
}

/** Logos offered for a Custom link before you type, for sites without their own Type. */
export const CUSTOM_ICONS = [
	'logos:hashnode-icon',
	'logos:codepen-icon',
	'logos:codesandbox-icon',
	'logos:reddit-icon',
	'logos:mastodon-icon',
	'logos:bluesky',
	'logos:twitch',
	'logos:spotify-icon',
	'logos:figma',
	'logos:notion-icon',
	'logos:wordpress-icon',
	'logos:blogger',
	'logos:producthunt',
	'logos:patreon',
	'logos:upwork',
	'logos:npm-icon'
];

export function platformById(id: string) {
	return PLATFORMS.find((p) => p.id === id) ?? CUSTOM;
}

// Name part: letters, digits and the usual symbols, with single dots only between them
// (so "a.@b.com", ".a@b.com" and "a..b@c.com" fail). Domain: dot-separated parts that
// start and end with a letter or digit, ending in a TLD of 2+ letters.
const EMAIL =
	/^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

/** True when the address looks like a real email address. */
export function isEmail(address: string) {
	return address.length <= 254 && EMAIL.test(address);
}

/** An error message for a link, or null when it's fine. */
export function linkError(url: string, platform: Platform): string | null {
	const value = url.trim();
	if (!value) return 'Add a link.';
	if (platform.id === 'email') {
		const address = value.replace(/^mailto:/i, '');
		return isEmail(address) ? null : 'Enter a valid email address.';
	}
	if (platform.prefix !== 'https://' && value.replace(/\/+$/, '') === platform.prefix.replace(/\/+$/, '')) {
		return `Add your username after ${platform.prefix.replace(/^https?:\/\/(www\.)?/, '')}`;
	}
	if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(value)) return 'Enter a full link that starts with https://';
	return null;
}

/** Turns "name@site.com" into "mailto:name@site.com" for email links. */
export function normalizeLink(url: string, platform: Platform) {
	const value = url.trim();
	if (platform.id === 'email' && !/^mailto:/i.test(value)) return `mailto:${value}`;
	return value;
}

/** For comparing two links: case and a trailing slash don't count. */
export function sameLink(a: string, b: string) {
	const key = (u: string) => u.trim().replace(/\/+$/, '').toLowerCase();
	return key(a) === key(b);
}

/** How a link reads in the admin table: without https://, www. or mailto:. */
export function displayLink(url: string) {
	return url
		.trim()
		.replace(/^mailto:/i, '')
		.replace(/^https?:\/\//i, '')
		.replace(/^www\./i, '')
		.replace(/\/+$/, '');
}
