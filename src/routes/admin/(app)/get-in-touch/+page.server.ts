import { fail } from '@sveltejs/kit';
import { getSettings, updateSettings } from '#lib/server/settings.ts';
import { calKey } from '#lib/server/cal-key.ts';
import { bookingLink } from '#lib/booking.ts';

export async function load() {
	const { contact, availability } = await getSettings();
	// The page shows the last known hours first, then checks Cal.com itself.
	const key = await calKey();
	return {
		contact,
		connected: !!key,
		// Only its last characters ever leave the server.
		keyEnd: key?.end ?? null,
		hours: availability.hours
	};
}

export const actions = {
	/** Message and link text, from the Book a call card. */
	save: async ({ request }) => {
		const form = await request.formData();
		const { contact } = await getSettings();
		// Only changed fields are sent; the others keep what's saved now.
		const get = (k: 'message' | 'linkText') => (form.has(k) ? String(form.get(k)).trim() : contact[k]);
		const message = get('message');
		const linkText = get('linkText');
		const errors: Record<string, string> = {};
		if (contact.bookingUrl && !linkText) errors.linkText = 'Add the text for the link.';
		if (message.length > 120) errors.message = 'Keep it to 120 characters or fewer.';
		if (linkText.length > 40) errors.linkText = 'Keep it to 40 characters or fewer.';
		if (Object.keys(errors).length) return fail(400, { errors });
		const { after } = await updateSettings({
			contact: { ...(form.has('message') && { message }), ...(form.has('linkText') && { linkText }) }
		});
		return { saved: after.contact };
	},

	/** The booking link, edited in place and saved on its own. An empty one hides the section. */
	link: async ({ request }) => {
		const raw = String((await request.formData()).get('bookingUrl') ?? '');
		const bookingUrl = bookingLink(raw);
		if (bookingUrl === null) return fail(400, { message: 'Enter a valid link.' });
		await updateSettings({ contact: { bookingUrl } });
		return { link: true };
	}
};
