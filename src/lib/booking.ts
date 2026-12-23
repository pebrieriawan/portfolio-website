/**
 * The booking link as saved: https added when it was left out. Empty stays empty;
 * null means it isn't a valid https link.
 */
export function bookingLink(raw: string): string | null {
	const value = raw.trim();
	if (!value) return '';
	const url = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
	return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i.test(url) ? url : null;
}

/** How the link reads on the card: without https:// or www. */
export function shortBookingLink(url: string) {
	return url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
}
