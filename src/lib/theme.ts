const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Switches between light and dark and remembers the choice in a cookie.
 * The change fades smoothly: a cross-fade where the browser supports view
 * transitions, a short color transition elsewhere, and none with reduced motion.
 */
export function toggleTheme(cookieName: 'theme' | 'admin_theme') {
	const root = document.documentElement;
	const next = currentTheme() === 'dark' ? 'light' : 'dark';
	document.cookie = `${cookieName}=${next}; path=/; max-age=31536000; samesite=lax`;

	const apply = () => {
		root.dataset.theme = next;
	};
	if (reducedMotion()) {
		apply();
	} else if (document.startViewTransition) {
		document.startViewTransition(apply);
	} else {
		// Colors only for this one switch, so page load and accent changes stay instant.
		root.classList.add('theme-switching');
		apply();
		window.setTimeout(() => root.classList.remove('theme-switching'), 400);
	}
	return next;
}

export function currentTheme(): 'light' | 'dark' {
	const root = document.documentElement;
	return (root.dataset.theme as 'light' | 'dark' | undefined) ??
		(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
