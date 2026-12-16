import { fail } from '@sveltejs/kit';
import { getSettings, saveSettings } from '#lib/server/settings.ts';
import { deleteFile, getFileMeta, saveFile } from '#lib/server/files.ts';
import { MB, readUpload } from '#lib/server/uploads.ts';
import type { Profile } from '#lib/types.ts';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function load() {
	const { profile } = await getSettings();
	return { cv: await getFileMeta(profile.cvFileId) };
}

export const actions = {
	save: async ({ request }) => {
		const form = await request.formData();
		const get = (k: string) => String(form.get(k) ?? '').trim();
		const values = {
			fullName: get('fullName'),
			shortName: get('shortName'),
			greeting: get('greeting'),
			publicEmail: get('publicEmail'),
			intro: get('intro')
		};
		const errors: Partial<Record<keyof typeof values, string>> = {};
		if (!values.fullName) errors.fullName = 'Add your full name.';
		if (!values.shortName) errors.shortName = 'Add a short name for the logo.';
		else if (values.shortName.length > 6) errors.shortName = 'Keep it to 6 characters or fewer.';
		if (values.publicEmail && !EMAIL.test(values.publicEmail)) errors.publicEmail = 'Enter a valid email address.';
		if (values.intro.length > 160) errors.intro = 'Keep it to 160 characters or fewer.';
		if (Object.keys(errors).length) return fail(400, { errors });

		const { profile } = await getSettings();
		// Only the current fields are kept, so older ones (role, location) drop out on save.
		await saveSettings('profile', {
			...values,
			photoFileId: profile.photoFileId,
			cvFileId: profile.cvFileId
		} satisfies Profile);
		return { saved: true };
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
