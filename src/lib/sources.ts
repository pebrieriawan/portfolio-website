/**
 * Where visitors come from.
 *
 * The 8 apps below are recognised from the main link on their own, from the
 * in-app browser (User-Agent) or the page that sent the visitor (Referer).
 * Other sites are named after their domain. Places that hide where a visitor
 * came from, like WhatsApp or a PDF, get a short link such as /wa or /cv.
 */

export interface SourceDef {
	id: string;
	name: string;
	icon: string;
}

export const MAIN_APPS: SourceDef[] = [
	{ id: 'instagram', name: 'Instagram', icon: 'logos:instagram-icon' },
	{ id: 'tiktok', name: 'TikTok', icon: 'logos:tiktok-icon' },
	{ id: 'linkedin', name: 'LinkedIn', icon: 'logos:linkedin-icon' },
	{ id: 'facebook', name: 'Facebook', icon: 'logos:facebook' },
	{ id: 'x', name: 'X', icon: 'logos:x' },
	{ id: 'threads', name: 'Threads', icon: 'logos:threads-icon' },
	{ id: 'youtube', name: 'YouTube', icon: 'logos:youtube-icon' },
	{ id: 'github', name: 'GitHub', icon: 'logos:github-icon' }
];

export interface ShortPreset {
	slug: string;
	name: string;
	icon: string;
}

/** Suggested short links, in the order the picker shows them. */
export const SHORT_PRESETS: ShortPreset[] = [
	{ slug: 'cv', name: 'CV (PDF)', icon: 'app:file-text' },
	{ slug: 'wa', name: 'WhatsApp', icon: 'logos:whatsapp-icon' },
	{ slug: 'line', name: 'LINE', icon: 'app:line' },
	{ slug: 'glints', name: 'Glints', icon: 'app:glints' },
	{ slug: 'jobstreet', name: 'JobStreet', icon: 'app:jobstreet' },
	{ slug: 'kalibrr', name: 'Kalibrr', icon: 'app:kalibrr' },
	{ slug: 'indeed', name: 'Indeed', icon: 'app:indeed' },
	{ slug: 'kaggle', name: 'Kaggle', icon: 'app:kaggle' },
	{ slug: 'email', name: 'Email', icon: 'app:mail' },
	{ slug: 'telegram', name: 'Telegram', icon: 'logos:telegram' },
	{ slug: 'discord', name: 'Discord', icon: 'logos:discord-icon' },
	{ slug: 'messenger', name: 'Messenger', icon: 'logos:messenger' },
	{ slug: 'signal', name: 'Signal', icon: 'logos:signal' },
	{ slug: 'slack', name: 'Slack', icon: 'logos:slack-icon' },
	{ slug: 'teams', name: 'Microsoft Teams', icon: 'logos:microsoft-teams' },
	{ slug: 'upwork', name: 'Upwork', icon: 'app:upwork' },
	{ slug: 'linktree', name: 'Linktree', icon: 'app:linktree' }
];

/** The address of a short link: 1 to 30 letters, digits and hyphens, with no hyphen at the ends. */
export const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,28}[a-z0-9])?$/;

/** Paths the site already uses, so a short link can't take them. */
export const RESERVED_SLUGS = new Set([
	'admin',
	'api',
	'files',
	'favicon.svg',
	'sitemap.xml',
	'robots.txt',
	'cv.pdf',
	'login',
	'logout'
]);

/** "My Newsletter!" -> "my-newsletter" */
export function slugify(name: string): string {
	return name
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 30)
		.replace(/-+$/, '');
}
