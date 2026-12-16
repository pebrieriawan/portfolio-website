const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Switches between light and dark and remembers the choice in a cookie.
 * Where the browser supports view transitions, the new theme grows in a circle
 * from the theme button (`origin`) until it covers the page. Elsewhere the
 * colors fade, and with reduced motion the switch is instant.
 */
export function toggleTheme(cookieName: 'theme' | 'admin_theme', origin?: { x: number; y: number }) {
	const root = document.documentElement;
	const next = currentTheme() === 'dark' ? 'light' : 'dark';
	document.cookie = `${cookieName}=${next}; path=/; max-age=31536000; samesite=lax`;

	const apply = () => {
		root.dataset.theme = next;
	};
	if (reducedMotion()) {
		apply();
	} else if (document.startViewTransition) {
		const x = origin?.x ?? innerWidth / 2;
		const y = origin?.y ?? innerHeight / 2;
		// Far enough to reach the furthest corner of the screen.
		const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
		const transition = document.startViewTransition(apply);
		transition.ready
			.then(() => {
				root.animate(
					{ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
					{ duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
				);
			})
			.catch(() => {});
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
