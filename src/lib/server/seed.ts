import type { Settings } from '#lib/types.ts';

// What a new site starts with: placeholder text and no projects, badges or links.
// Everything is added and changed in the admin panel, not here.

export const defaultSettings: Settings = {
	profile: {
		fullName: 'Your Name',
		nickname: 'Your Name',
		greeting: "Hey, I'm",
		intro: 'Write a short intro about yourself in the admin panel.',
		photoFileId: null,
		cvFileId: null,
		email: ''
	},
	site: {
		title: 'My Portfolio',
		description: 'My projects, tech stack and links.',
		logoText: 'YN',
		copyrightName: 'Your Name',
		footerNote: '',
		timeZone: 'UTC'
	},
	theme: {
		defaultMode: 'system',
		accent: 'amber',
		customAccent: '',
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
