/** A little longer than the icon swap, the longest part of the switch. */
const SWITCH_TIME = 500;
let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * Switches between light and dark and remembers the choice in a cookie.
 * The page stays still while its colors fade and the icon in the button turns
 * (see app.css and ThemeToggle.svelte). With reduced motion the switch is instant.
 */
export function toggleTheme(cookieName: 'theme' | 'admin_theme') {
	const root = document.documentElement;
	const next = currentTheme() === 'dark' ? 'light' : 'dark';
	document.cookie = `${cookieName}=${next}; path=/; max-age=31536000; samesite=lax`;

	// Only for this one switch, so page load and accent changes stay instant.
	root.classList.add('theme-switching');
	clearTimeout(timer);
	timer = setTimeout(() => root.classList.remove('theme-switching'), SWITCH_TIME);
	root.dataset.theme = next;
	return next;
}

/** The theme on screen now. Without a choice, the device decides. */
export function currentTheme(): 'light' | 'dark' {
	const root = document.documentElement;
	return (root.dataset.theme as 'light' | 'dark' | undefined) ??
		(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

/** Shows a new default mode right away, unless this browser has its own choice for the admin. */
export function useDefaultMode(mode: 'light' | 'dark' | 'system') {
	if (/(^|; )admin_theme=/.test(document.cookie)) return;
	if (mode === 'system') delete document.documentElement.dataset.theme;
	else document.documentElement.dataset.theme = mode;
}
