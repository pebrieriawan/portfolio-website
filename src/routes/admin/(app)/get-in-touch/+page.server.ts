import { fail } from '@sveltejs/kit';
import { getSettings, saveSettings } from '#lib/server/settings.ts';
import { calConnected } from '#lib/server/cal.ts';
import { bookingLink } from '#lib/booking.ts';

export async function load() {
	const { contact, availability, site } = await getSettings();
	// The page shows the last known hours first, then checks Cal.com itself.
	return { contact, connected: calConnected(), hours: availability.hours, zone: site.timeZone };
}

export const actions = {
	/** Message and link text, from the Book a call card. */
	save: async ({ request }) => {
		const form = await request.formData();
		const { contact } = await getSettings();
		// Only changed fields are sent; the others keep what's saved now.
		const get = (k: 'message' | 'linkText') => (form.has(k) ? String(form.get(k)).trim() : contact[k]);
		const message = get('message').slice(0, 120);
		const linkText = get('linkText').slice(0, 40);
		const errors: Record<string, string> = {};
		if (contact.bookingUrl && !linkText) errors.linkText = 'Add the text for the link.';
		if (Object.keys(errors).length) return fail(400, { errors });
		await saveSettings('contact', { ...contact, message, linkText });
		return { saved: { message, linkText } };
	},

	/** The booking link, edited in place and saved on its own. An empty one hides the section. */
	link: async ({ request }) => {
		const raw = String((await request.formData()).get('bookingUrl') ?? '');
		const bookingUrl = bookingLink(raw);
		if (bookingUrl === null) return fail(400, { message: 'Enter a valid link.' });
		const { contact } = await getSettings();
		await saveSettings('contact', { ...contact, bookingUrl });
		return { link: true };
	}
};
