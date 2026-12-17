const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "15 Dec 2026", in the given time zone (the one set in Settings). */
export function formatDate(iso: string, timeZone?: string) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '';
	try {
		const [y, m, day] = new Intl.DateTimeFormat('en-CA', { timeZone }).format(d).split('-').map(Number);
		return `${day} ${MONTHS[m - 1]} ${y}`;
	} catch {
		return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
	}
}

/** "240 KB", "1.2 MB" */
export function formatSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatNumber(n: number) {
	return n.toLocaleString('en-US');
}
