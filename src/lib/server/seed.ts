import type { Settings } from '#lib/types.ts';

// Content from the Figma design, used the first time the site starts.
// Everything here can be edited later in the admin panel.

export const defaultSettings: Settings = {
	profile: {
		fullName: 'Pebri Eriawan',
		greeting: "Hey, I'm",
		intro:
			'A programmer and Information Systems graduate from Bali, Indonesia, building modern web apps, small tools, and fun side projects.',
		photoFileId: null,
		cvFileId: null,
		email: 'pebrieriawan01@gmail.com'
	},
	site: {
		title: 'Pebri Eriawan Portfolio',
		description:
			'Pebri Eriawan is a programmer from Bali, Indonesia, building modern web apps, small tools, and fun side projects.',
		logoText: 'PE',
		copyrightName: 'Pebri Eriawan',
		footerNote: 'Made in Bali, Indonesia',
		timeZone: 'Asia/Makassar'
	},
	theme: {
		defaultMode: 'system',
		accent: 'amber',
		customAccent: '#0d9488',
		showThemeSwitch: true,
		showMenuLinks: true,
		showLogo: true,
		showCopyright: true,
		showFooterNote: true
	},
	sections: {
		techStack: true,
		projects: true,
		findMe: true,
		contact: true
	},
	contact: {
		message: 'Want to talk it through? Book a call on',
		linkText: 'Cal.com',
		bookingUrl: ''
	},
	availability: {
		hours: null,
		checkedAt: 0
	}
};

const gh = 'https://github.com/pebrieriawan';

export const seedProjects = [
	{ title: 'claude-usage', description: 'Tray widget for Claude Code limits and token usage.', githubUrl: `${gh}/claude-usage`, icon: 'fc:bar-chart', published: true },
	{ title: 'Portfolio Website', description: 'This site, with an admin dashboard to edit everything.', githubUrl: `${gh}/portfolio-website`, icon: 'fc:globe', published: true },
	{ title: 'MagangHub Helper', description: 'Chrome extension for my daily internship reports.', githubUrl: `${gh}/maganghub-helper`, icon: 'fc:puzzle', published: true },
	{ title: 'Anime Wishlist', description: 'Android app to track anime and manga, with release alerts.', githubUrl: `${gh}/anime-wishlist`, icon: 'fc:phone-android', published: true },
	{ title: 'Linux Dotfiles', description: 'My Linux desktop setup: shell, terminal, and window manager.', githubUrl: `${gh}/dotfiles`, icon: 'fc:command-line', published: false },
	{ title: 'Profile README', description: 'My GitHub profile intro and the tools I use.', githubUrl: `${gh}/pebrieriawan`, icon: 'fc:document', published: false }
];

export const seedBadges = [
	{ name: 'C++', icon: 'logos:c-plusplus' },
	{ name: 'CSS', icon: 'logos:css-3' },
	{ name: 'GitHub', icon: 'logos:github-icon' },
	{ name: 'HTML', icon: 'logos:html-5' },
	{ name: 'JavaScript', icon: 'logos:javascript' },
	{ name: 'Kotlin', icon: 'logos:kotlin-icon' },
	{ name: 'Laravel', icon: 'logos:laravel' },
	{ name: 'Linux', icon: 'logos:linux-tux' },
	{ name: 'MySQL', icon: 'logos:mysql-icon' },
	{ name: 'PHP', icon: 'logos:php' },
	{ name: 'React', icon: 'logos:react' },
	{ name: 'Rust', icon: 'logos:rust' }
];

export const seedSocialLinks = [
	{ platform: 'github', label: 'GitHub', url: 'https://github.com/pebrieriawan', icon: 'logos:github-icon' },
	{ platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/pebrieriawan/', icon: 'logos:linkedin-icon' }
];
