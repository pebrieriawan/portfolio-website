import { fail } from '@sveltejs/kit';
import { getSettings, updateSettings } from '#lib/server/settings.ts';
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
		const admin = await getAdmin();
		// Only changed fields are sent; the others keep what's saved now.
		const get = (k: string, now: string) => (form.has(k) ? String(form.get(k)).trim() : now);
		const on = (k: string, now: boolean) => (form.has(k) ? form.get(k) === 'on' : now);

		const site: SiteSettings = {
			title: get('title', current.site.title),
			description: get('description', current.site.description),
			logoText: get('logoText', current.site.logoText),
			copyrightName: get('copyrightName', current.site.copyrightName),
			footerNote: get('footerNote', current.site.footerNote),
			// Follows the admin's device; see /admin/api/timezone.
			timeZone: current.site.timeZone
		};
		const mode = get('defaultMode', current.theme.defaultMode) as ThemeMode;
		const accent = get('accent', current.theme.accent) as Accent;
		const sentAccent = get('customAccent', current.theme.customAccent).toLowerCase();
		const customAccent = HEX.test(sentAccent) ? sentAccent : current.theme.customAccent;
		const theme: ThemeSettings = {
			defaultMode: MODES.includes(mode) ? mode : 'system',
			accent: ACCENTS.includes(accent) && (accent !== 'custom' || customAccent) ? accent : 'amber',
			customAccent,
			showThemeSwitch: on('showThemeSwitch', current.theme.showThemeSwitch),
			showMenuLinks: on('showMenuLinks', current.theme.showMenuLinks),
			showLogo: on('showLogo', current.theme.showLogo),
			showCopyright: on('showCopyright', current.theme.showCopyright),
			showFooterNote: on('showFooterNote', current.theme.showFooterNote)
		};
		const sections: SectionSettings = {
			techStack: on('techStack', current.sections.techStack),
			projects: on('projects', current.sections.projects),
			findMe: on('findMe', current.sections.findMe),
			contact: on('contact', current.sections.contact)
		};
		const email = get('email', admin?.email ?? '').toLowerCase();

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

		const sent = <T extends object>(group: T) =>
			Object.fromEntries(Object.entries(group).filter(([key]) => form.has(key))) as Partial<T>;
		const { after } = await updateSettings({ site: sent(site), theme: sent(theme), sections: sent(sections) });
		if (admin && admin.email !== email) await setAdminEmail(email);
		return { saved: { site: after.site, theme: after.theme, sections: after.sections, adminEmail: email } };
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
