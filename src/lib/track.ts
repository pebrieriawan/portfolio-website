/**
 * Sends something to count, also while the page is closing. It goes as JSON: a plain beacon
 * counts as a form, which the server turns down when the site is opened with www.
 */
export function sendCount(path: string) {
	// Browsers run by a script say so.
	if (navigator.webdriver) return;
	navigator.sendBeacon?.(path, new Blob([], { type: 'application/json' }));
}

/** How long the page has to be on screen before the visit counts. */
const ON_SCREEN = 2000;

/**
 * Reports a visit once the page has been on screen for two seconds. A page that opens in a
 * background tab waits until it's looked at. Returns a function that stops waiting.
 */
export function reportVisit(): () => void {
	let timer: ReturnType<typeof setTimeout> | undefined;

	function stop() {
		clearTimeout(timer);
		document.removeEventListener('visibilitychange', wait);
	}
	function wait() {
		clearTimeout(timer);
		if (document.visibilityState !== 'visible') return;
		timer = setTimeout(() => {
			stop();
			sendCount(`/api/visit?from=${encodeURIComponent(document.referrer.slice(0, 500))}`);
		}, ON_SCREEN);
	}

	document.addEventListener('visibilitychange', wait);
	wait();
	return stop;
}
