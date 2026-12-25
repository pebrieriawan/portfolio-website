import { fail } from '@sveltejs/kit';
import { getSettings, saveSettings } from '#lib/server/settings.ts';
import { endOtherSessions, getAdmin, setAdminEmail, setAdminPassword, verifyPassword } from '#lib/server/auth.ts';
import { HEX } from '#lib/accent.ts';
import type { Accent, SectionSettings, SiteSettings, ThemeMode, ThemeSettings } from '#lib/types.ts';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MODES: ThemeMode[] = ['light', 'dark', 'system'];
const ACCENTS: Accent[] = ['amber', 'rose', 'violet', 'blue', 'green', 'custom'];

export async function load() {
	const { site, theme, sections } = await getSettings();
	const admin = await getAdmin();
	return { site, theme, sections, adminEmail: admin?.email ?? '' };
}

export const actions = {
	save: async ({ request }) => {
		const form = await request.formData();
		const current = await getSettings();
		const get = (k: string) => String(form.get(k) ?? '').trim();
		const on = (k: string) => form.get(k) === 'on';

		const site: SiteSettings = {
			title: get('title'),
			description: get('description'),
			logoText: get('logoText'),
			copyrightName: get('copyrightName'),
			footerNote: get('footerNote'),
			// Follows the admin's device; see /admin/api/timezone.
			timeZone: current.site.timeZone
		};
		const mode = get('defaultMode') as ThemeMode;
		const accent = get('accent') as Accent;
		const customAccent = get('customAccent').toLowerCase();
		const theme: ThemeSettings = {
			defaultMode: MODES.includes(mode) ? mode : 'system',
			accent: ACCENTS.includes(accent) ? accent : 'amber',
			customAccent: HEX.test(customAccent) ? customAccent : current.theme.customAccent,
			showThemeSwitch: on('showThemeSwitch'),
			showMenuLinks: on('showMenuLinks'),
			showLogo: on('showLogo'),
			showCopyright: on('showCopyright'),
			showFooterNote: on('showFooterNote')
		};
		const sections: SectionSettings = {
			techStack: on('techStack'),
			projects: on('projects'),
			findMe: on('findMe'),
			contact: on('contact')
		};
		const email = get('email').toLowerCase();

		const errors: Record<string, string> = {};
		if (!site.title) errors.title = 'Add a site title.';
		else if (site.title.length > 70) errors.title = 'Keep it to 70 characters or fewer.';
		if (site.description.length > 160) errors.description = 'Keep it to 160 characters or fewer.';
		if (!site.logoText) errors.logoText = 'Add the text for your logo.';
		else if (site.logoText.length > 6) errors.logoText = 'Keep it to 6 characters or fewer.';
		if (!site.copyrightName && theme.showCopyright) errors.copyrightName = 'Add the name for the footer.';
		else if (site.copyrightName.length > 60) errors.copyrightName = 'Keep it to 60 characters or fewer.';
		if (site.footerNote.length > 80) errors.footerNote = 'Keep it to 80 characters or fewer.';
		if (!EMAIL.test(email)) errors.email = 'Enter a valid email address.';
		if (Object.keys(errors).length) return fail(400, { errors });

		await saveSettings('site', site);
		await saveSettings('theme', theme);
		await saveSettings('sections', sections);
		const admin = await getAdmin();
		if (admin && admin.email !== email) await setAdminEmail(email);
		return { saved: true };
	},

	password: async ({ request, cookies }) => {
		const form = await request.formData();
		const current = String(form.get('current') ?? '');
		const next = String(form.get('next') ?? '');
		const confirm = String(form.get('confirm') ?? '');

		const errors: Record<string, string> = {};
		const admin = await getAdmin();
		if (!current) errors.current = 'Enter your current password.';
		else if (!admin || !(await verifyPassword(current, admin.passwordHash))) errors.current = "That password isn't right.";
		if (next.length < 10) errors.next = 'Use at least 10 characters.';
		else if (next === current) errors.next = 'Pick a password you have not used here.';
		if (confirm !== next) errors.confirm = "The passwords don't match.";
		if (Object.keys(errors).length) return fail(400, { errors });

		await setAdminPassword(next);
		await endOtherSessions(cookies);
		return { password: true };
	}
};
