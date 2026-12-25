import { fail } from '@sveltejs/kit';
import { getSettings, saveSettings } from '#lib/server/settings.ts';
import { deleteFile, getFileMeta, saveFile } from '#lib/server/files.ts';
import { MB, readUpload } from '#lib/server/uploads.ts';
import { iconSvg } from '#lib/server/icons.ts';
import type { Profile } from '#lib/types.ts';
import { isEmail } from '#lib/platforms.ts';

export async function load() {
	const { profile, site } = await getSettings();
	return { cv: await getFileMeta(profile.cvFileId), logoText: site.logoText, gmailSvg: iconSvg('logos:google-gmail') };
}

export const actions = {
	save: async ({ request }) => {
		const form = await request.formData();
		const { profile } = await getSettings();
		// Only changed fields are sent; the others keep what's saved now.
		const get = (k: 'fullName' | 'greeting' | 'intro') => (form.has(k) ? String(form.get(k)).trim() : profile[k]);
		const values = {
			fullName: get('fullName'),
			greeting: get('greeting'),
			intro: get('intro')
		};
		const errors: Partial<Record<keyof typeof values, string>> = {};
		if (values.greeting.length > 60) errors.greeting = 'Keep it to 60 characters or fewer.';
		if (!values.fullName) errors.fullName = 'Add your full name.';
		else if (values.fullName.length > 60) errors.fullName = 'Keep it to 60 characters or fewer.';
		if (values.intro.length > 160) errors.intro = 'Keep it to 160 characters or fewer.';
		if (Object.keys(errors).length) return fail(400, { errors });

		// Only the current fields are kept, so older ones drop out on save.
		await saveSettings('profile', {
			...values,
			photoFileId: profile.photoFileId,
			cvFileId: profile.cvFileId,
			email: profile.email
		} satisfies Profile);
		return { saved: values };
	},

	/** The email for the Send email button. An empty one hides the button. */
	email: async ({ request }) => {
		const email = String((await request.formData()).get('email') ?? '').trim();
		if (email && !isEmail(email)) return fail(400, { message: 'Enter a valid email address.' });
		const { profile } = await getSettings();
		await saveSettings('profile', { ...profile, email });
		return { email: true };
	},

	photo: async ({ request }) => {
		const upload = await readUpload(await request.formData(), 'photo', {
			types: ['image/png', 'image/jpeg', 'image/webp'],
			maxBytes: 2 * MB,
			label: 'photo'
		});
		if (upload.error) return upload.error;
		const { profile } = await getSettings();
		const id = await saveFile(upload.file);
		await saveSettings('profile', { ...profile, photoFileId: id });
		await deleteFile(profile.photoFileId);
		return { photo: true };
	},

	removePhoto: async () => {
		const { profile } = await getSettings();
		await saveSettings('profile', { ...profile, photoFileId: null });
		await deleteFile(profile.photoFileId);
		return { photo: true };
	},

	cv: async ({ request }) => {
		const upload = await readUpload(await request.formData(), 'cv', {
			types: ['application/pdf'],
			maxBytes: 10 * MB,
			label: 'CV'
		});
		if (upload.error) return upload.error;
		const { profile } = await getSettings();
		const id = await saveFile(upload.file);
		await saveSettings('profile', { ...profile, cvFileId: id });
		await deleteFile(profile.cvFileId);
		return { cv: true };
	},

	removeCv: async () => {
		const { profile } = await getSettings();
		await saveSettings('profile', { ...profile, cvFileId: null });
		await deleteFile(profile.cvFileId);
		return { cv: true };
	}
};
