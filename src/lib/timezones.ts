/** Time zones shown first in the Settings list; search finds every other zone. */
export const COMMON_ZONES = ['Asia/Makassar', 'Asia/Jakarta', 'Asia/Jayapura', 'Asia/Singapore', 'UTC'];

export const DEFAULT_ZONE = 'Asia/Makassar';

/** Every time zone this browser or server knows, plus UTC. */
export function allZones(): string[] {
	const list =
		typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : COMMON_ZONES;
	return list.includes('UTC') ? list : [...list, 'UTC'];
}

export function isZone(tz: string): boolean {
	if (!tz) return false;
	try {
		new Intl.DateTimeFormat('en-US', { timeZone: tz });
		return true;
	} catch {
		return false;
	}
}

/** "UTC+08:00" for a zone at the given moment. */
export function offsetLabel(tz: string, date = new Date()): string {
	try {
		const part = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })
			.formatToParts(date)
			.find((p) => p.type === 'timeZoneName')?.value;
		const m = part?.match(/GMT([+-]\d{2}:\d{2})?/);
		return `UTC${m?.[1] ?? '+00:00'}`;
	} catch {
		return 'UTC+00:00';
	}
}

/** The date (YYYY-MM-DD) in a time zone. */
export function dayIn(tz: string, date = new Date()): string {
	try {
		return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(date);
	} catch {
		return date.toISOString().slice(0, 10);
	}
}
