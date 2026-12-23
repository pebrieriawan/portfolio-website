const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Switches between light and dark and remembers the choice in a cookie.
 * Where the browser supports view transitions it plays the circle reveal from
 * the design reference: going dark, a dark circle grows from the top-right
 * corner while its center moves to the middle of the screen until it covers
 * everything; going light, that dark circle shrinks back into the corner.
 * Elsewhere the colors fade, and with reduced motion the switch is instant.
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
		const w = innerWidth;
		const h = innerHeight;
		const corner = `circle(0px at ${w}px 0px)`;
		const full = `circle(${Math.hypot(w / 2, h / 2)}px at ${w / 2}px ${h / 2}px)`;
		// The dark snapshot is always the one on top (see app.css).
		root.dataset.themeSwitch = next;
		const transition = document.startViewTransition(apply);
		transition.ready
			.then(() => {
				root.animate(
					{ clipPath: next === 'dark' ? [corner, full] : [full, corner] },
					{
						duration: 300,
						easing: 'ease-out',
						fill: 'forwards',
						pseudoElement: next === 'dark' ? '::view-transition-new(root)' : '::view-transition-old(root)'
					}
				);
			})
			.catch(() => {});
		transition.finished.finally(() => delete root.dataset.themeSwitch);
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
