/** Used until the dashboard is opened and sends the time zone of its device. */
export const DEFAULT_ZONE = 'UTC';

/** Whether this is a time zone that Node.js and the browser know. */
export function isZone(tz: string): boolean {
	if (!tz) return false;
	try {
		new Intl.DateTimeFormat('en-US', { timeZone: tz });
		return true;
	} catch {
		return false;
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

const ZONE_ABBR: Record<string, string> = {
	'Asia/Jakarta': 'WIB',
	'Asia/Pontianak': 'WIB',
	'Asia/Makassar': 'WITA',
	'Asia/Jayapura': 'WIT',
	UTC: 'UTC'
};

/** The clock in a time zone: "10:24", "WITA", "Wednesday, 17 December 2026" and the hour. */
export function clockIn(tz: string, date = new Date()) {
	let parts: Intl.DateTimeFormatPart[];
	try {
		parts = new Intl.DateTimeFormat('en-GB', {
			timeZone: tz,
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			hourCycle: 'h23',
			timeZoneName: 'short'
		}).formatToParts(date);
	} catch {
		return clockIn('UTC', date);
	}
	const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
	const hour = Number(get('hour')) % 24;
	return {
		time: `${String(hour).padStart(2, '0')}:${get('minute')}`,
		zone: ZONE_ABBR[tz] ?? get('timeZoneName').replace(/^GMT/, 'UTC'),
		date: `${get('weekday')}, ${get('day')} ${get('month')} ${get('year')}`,
		hour
	};
}

/** Good morning 05:00 to 11:59, good afternoon 12:00 to 17:59, good evening 18:00 to 04:59. */
export function greeting(hour: number): string {
	if (hour >= 5 && hour < 12) return 'Good morning';
	if (hour >= 12 && hour < 18) return 'Good afternoon';
	return 'Good evening';
}
