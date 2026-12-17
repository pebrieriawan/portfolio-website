export type ThemeMode = 'light' | 'dark' | 'system';
export type Accent = 'amber' | 'orange' | 'rose' | 'fuchsia' | 'violet' | 'blue' | 'teal' | 'green' | 'custom';

export interface Profile {
	fullName: string;
	greeting: string;
	intro: string;
	photoFileId: string | null;
	cvFileId: string | null;
}

export interface SiteSettings {
	title: string;
	description: string;
	/** Text next to the > in the logo, also the avatar initials. */
	logoText: string;
	copyrightName: string;
	footerNote: string;
	/** IANA time zone for dates in the dashboard and for counting visits per day. */
	timeZone: string;
}

export interface ThemeSettings {
	defaultMode: ThemeMode;
	accent: Accent;
	/** HEX color used when accent is 'custom'. */
	customAccent: string;
	showThemeSwitch: boolean;
	showMenuLinks: boolean;
}

export interface SectionSettings {
	techStack: boolean;
	projects: boolean;
	findMe: boolean;
	contact: boolean;
}

export interface Settings {
	profile: Profile;
	site: SiteSettings;
	theme: ThemeSettings;
	sections: SectionSettings;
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
