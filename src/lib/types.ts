import type { Hours } from './availability.ts';

export type ThemeMode = 'light' | 'dark' | 'system';
export type Accent = 'amber' | 'rose' | 'violet' | 'blue' | 'green' | 'custom';

export interface Profile {
	/** The name on the home page. */
	fullName: string;
	/** What the dashboard calls you. Empty uses the display name. */
	nickname: string;
	greeting: string;
	intro: string;
	photoFileId: string | null;
	cvFileId: string | null;
	/** Used by the Send email button on the home page. Empty hides the button. */
	email: string;
}

export interface SiteSettings {
	title: string;
	description: string;
	/** Text next to the > in the logo, also the avatar initials. */
	logoText: string;
	copyrightName: string;
	footerNote: string;
	/** IANA time zone for dates in the dashboard and for counting visits per day.
	 * Taken from the admin's own device, not set by hand. */
	timeZone: string;
}

export interface ThemeSettings {
	defaultMode: ThemeMode;
	accent: Accent;
	/** HEX color used when accent is 'custom'. Empty until one is chosen. */
	customAccent: string;
	showThemeSwitch: boolean;
	showMenuLinks: boolean;
	showLogo: boolean;
	showCopyright: boolean;
	showFooterNote: boolean;
}

export interface SectionSettings {
	techStack: boolean;
	projects: boolean;
	findMe: boolean;
	contact: boolean;
}

/** The Get in touch line at the bottom of the home page: message, then the link. */
export interface ContactSettings {
	message: string;
	linkText: string;
	/** Booking page, like a Cal.com link. Empty hides the section. */
	bookingUrl: string;
}

/** The last hours read from Cal.com, so the site can show them without asking every time. */
export interface AvailabilitySettings {
	/** Null when no hours are set. */
	hours: Hours | null;
	/** When they were read, in milliseconds. 0 means never. */
	checkedAt: number;
}

export interface Settings {
	profile: Profile;
	site: SiteSettings;
	theme: ThemeSettings;
	sections: SectionSettings;
	contact: ContactSettings;
	availability: AvailabilitySettings;
}

/** Icon reference: "logos:react", "fc:globe", or "file:<id>" for an upload. */
export type IconRef = string;

export interface Project {
	id: number;
	title: string;
	description: string;
	githubUrl: string;
	icon: IconRef;
	published: boolean;
	position: number;
	repoId: number | null;
	createdAt: string;
	updatedAt: string;
}

export interface Badge {
	id: number;
	name: string;
	icon: IconRef;
	position: number;
}

export interface SocialLink {
	id: number;
	platform: string;
	label: string;
	url: string;
	icon: IconRef;
	visible: boolean;
	position: number;
}

export interface FileMeta {
	id: string;
	name: string;
	mime: string;
	size: number;
	createdAt: string;
}
