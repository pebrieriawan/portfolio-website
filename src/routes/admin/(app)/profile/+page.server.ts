import { fail } from '@sveltejs/kit';
import { getSettings, updateSettings } from '#lib/server/settings.ts';
import { deleteFile, getFileMeta, saveFile } from '#lib/server/files.ts';
import { MB, readUpload } from '#lib/server/uploads.ts';
import { iconSvg } from '#lib/server/icons.ts';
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
		const get = (k: 'fullName' | 'nickname' | 'greeting' | 'intro') => (form.has(k) ? String(form.get(k)).trim() : profile[k]);
		const values = {
			fullName: get('fullName'),
			nickname: get('nickname'),
			greeting: get('greeting'),
			intro: get('intro')
		};
		const errors: Partial<Record<keyof typeof values, string>> = {};
		if (values.greeting.length > 60) errors.greeting = 'Keep it to 60 characters or fewer.';
		if (!values.fullName) errors.fullName = 'Add your display name.';
		else if (values.fullName.length > 60) errors.fullName = 'Keep it to 60 characters or fewer.';
		if (values.nickname.length > 30) errors.nickname = 'Keep it to 30 characters or fewer.';
		if (values.intro.length > 160) errors.intro = 'Keep it to 160 characters or fewer.';
		if (Object.keys(errors).length) return fail(400, { errors });

		const changed = Object.fromEntries(Object.entries(values).filter(([key]) => form.has(key)));
		const { after } = await updateSettings({ profile: changed });
		return { saved: after.profile };
	},

	/** The email for the Send email button. An empty one hides the button. */
	email: async ({ request }) => {
		const email = String((await request.formData()).get('email') ?? '').trim();
		if (email && !isEmail(email)) return fail(400, { message: 'Enter a valid email address.' });
		await updateSettings({ profile: { email } });
		return { email: true };
	},

	photo: async ({ request }) => {
		const upload = await readUpload(await request.formData(), 'photo', {
			types: ['image/png', 'image/jpeg', 'image/webp'],
			maxBytes: 2 * MB,
			label: 'photo'
		});
		if (upload.error) return upload.error;
		const { before } = await updateSettings({ profile: { photoFileId: await saveFile(upload.file) } });
		await deleteFile(before.profile.photoFileId);
		return { photo: true };
	},

	removePhoto: async () => {
		const { before } = await updateSettings({ profile: { photoFileId: null } });
		await deleteFile(before.profile.photoFileId);
		return { photo: true };
	},

	cv: async ({ request }) => {
		const upload = await readUpload(await request.formData(), 'cv', {
			types: ['application/pdf'],
			maxBytes: 10 * MB,
			label: 'CV'
		});
		if (upload.error) return upload.error;
		const { before } = await updateSettings({ profile: { cvFileId: await saveFile(upload.file) } });
		await deleteFile(before.profile.cvFileId);
		return { cv: true };
	},

	removeCv: async () => {
		const { before } = await updateSettings({ profile: { cvFileId: null } });
		await deleteFile(before.profile.cvFileId);
		return { cv: true };
	}
};
