import { clockIn, isZone, DEFAULT_ZONE } from '#lib/timezones.ts';

/** One set of hours. Days count from 0 (Monday) to 6 (Sunday), times read "09:00". */
export interface HoursBlock {
	days: number[];
	from: string;
	to: string;
}

/** When calls can be booked, as set on Cal.com. */
export interface Hours {
	blocks: HoursBlock[];
	/** IANA time zone the hours are in. */
	timeZone: string;
}

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DEFAULT_HOURS: HoursBlock = { days: [0, 1, 2, 3, 4], from: '09:00', to: '17:00' };

export const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Every half hour of the day, for the From and To lists. */
export const TIMES = Array.from(
	{ length: 48 },
	(_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`
);

/** [0,1,2,3,4] -> "Mon-Fri", [0,2,3] -> "Mon, Wed, Thu". Three days in a row or more become a range. */
export function daysText(days: number[]): string {
	const sorted = [...new Set(days)].sort((a, b) => a - b);
	const parts: string[] = [];
	for (let i = 0; i < sorted.length; ) {
		let end = i;
		while (sorted[end + 1] === sorted[end] + 1) end++;
		if (end - i >= 2) parts.push(`${DAYS[sorted[i]]}-${DAYS[sorted[end]]}`);
		else for (let j = i; j <= end; j++) parts.push(DAYS[sorted[j]]);
		i = end + 1;
	}
	return parts.join(', ');
}

/**
 * The hours in pieces, so the times can stay on one line:
 * "Mon-Fri," + "09:00-17:00". Different hours per day read "Mon-Thu 09:00-17:00, Fri 09:00-12:00".
 */
export function hoursParts(hours: Hours): { days: string; time: string }[] {
	const many = hours.blocks.length > 1;
	return hours.blocks.map((b, i) => ({
		days: daysText(b.days) + (many ? '' : ','),
		time: `${b.from}-${b.to}` + (many && i < hours.blocks.length - 1 ? ',' : '')
	}));
}

export function hoursText(hours: Hours): string {
	return hoursParts(hours)
		.map((p) => `${p.days} ${p.time}`)
		.join(' ');
}

/** "UTC+8", the way visitors from anywhere can read it. */
export function utcOffset(timeZone: string, date = new Date()): string {
	const zone = isZone(timeZone) ? timeZone : DEFAULT_ZONE;
	const name = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' })
		.formatToParts(date)
		.find((p) => p.type === 'timeZoneName')?.value;
	return (name ?? 'UTC').replace(/^GMT/, 'UTC');
}

/** "WITA", or the offset for zones without a short name here. */
export function zoneName(timeZone: string): string {
	return clockIn(isZone(timeZone) ? timeZone : DEFAULT_ZONE).zone;
}
