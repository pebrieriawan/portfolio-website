/** Platforms offered in "Add a link", in the order shown (alphabetical, Website last). */
export interface Platform {
	id: string;
	name: string;
	icon: string;
	/** What the link starts with; the user adds their name after it. */
	prefix: string;
	hint: string;
}

const user = 'Add your username after the last slash.';

export const PLATFORMS: Platform[] = [
	{ id: 'behance', name: 'Behance', icon: 'logos:behance', prefix: 'https://www.behance.net/', hint: user },
	{ id: 'devto', name: 'Dev.to', icon: 'logos:dev', prefix: 'https://dev.to/', hint: user },
	{ id: 'discord', name: 'Discord', icon: 'logos:discord-icon', prefix: 'https://discord.gg/', hint: 'Add your invite code after the last slash.' },
	{ id: 'dribbble', name: 'Dribbble', icon: 'logos:dribbble-icon', prefix: 'https://dribbble.com/', hint: user },
	{ id: 'email', name: 'Email', icon: 'logos:google-gmail', prefix: 'mailto:', hint: 'Add your email address after mailto:' },
	{ id: 'facebook', name: 'Facebook', icon: 'logos:facebook', prefix: 'https://www.facebook.com/', hint: user },
	{ id: 'github', name: 'GitHub', icon: 'logos:github-icon', prefix: 'https://github.com/', hint: user },
	{ id: 'gitlab', name: 'GitLab', icon: 'logos:gitlab', prefix: 'https://gitlab.com/', hint: user },
	{ id: 'instagram', name: 'Instagram', icon: 'logos:instagram-icon', prefix: 'https://www.instagram.com/', hint: user },
	{ id: 'kaggle', name: 'Kaggle', icon: 'fc:bar-chart', prefix: 'https://www.kaggle.com/', hint: user },
	{ id: 'leetcode', name: 'LeetCode', icon: 'fc:command-line', prefix: 'https://leetcode.com/u/', hint: user },
	{ id: 'linkedin', name: 'LinkedIn', icon: 'logos:linkedin-icon', prefix: 'https://www.linkedin.com/in/', hint: user },
	{ id: 'medium', name: 'Medium', icon: 'logos:medium-icon', prefix: 'https://medium.com/@', hint: 'Add your username after the @.' },
	{ id: 'stackoverflow', name: 'Stack Overflow', icon: 'logos:stackoverflow-icon', prefix: 'https://stackoverflow.com/users/', hint: 'Add your user ID after the last slash.' },
	{ id: 'telegram', name: 'Telegram', icon: 'logos:telegram', prefix: 'https://t.me/', hint: user },
	{ id: 'threads', name: 'Threads', icon: 'logos:threads', prefix: 'https://www.threads.net/@', hint: 'Add your username after the @.' },
	{ id: 'tiktok', name: 'TikTok', icon: 'logos:tiktok-icon', prefix: 'https://www.tiktok.com/@', hint: 'Add your username after the @.' },
	{ id: 'whatsapp', name: 'WhatsApp', icon: 'logos:whatsapp-icon', prefix: 'https://wa.me/', hint: 'Add your number with the country code after the last slash.' },
	{ id: 'x', name: 'X', icon: 'logos:x', prefix: 'https://x.com/', hint: user },
	{ id: 'youtube', name: 'YouTube', icon: 'logos:youtube-icon', prefix: 'https://www.youtube.com/@', hint: 'Add your handle after the @.' },
	{ id: 'website', name: 'Website', icon: 'fc:globe', prefix: 'https://', hint: 'Paste the full link, starting with https://' }
];

export const CUSTOM: Platform = {
	id: 'custom',
	name: 'Custom link',
	icon: 'fc:link',
	prefix: 'https://',
	hint: 'Paste the full link, starting with https://'
};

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
		return isEmail(address) ? null : 'Enter a valid email address after mailto:';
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
