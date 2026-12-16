/** Switches between light and dark and remembers the choice in a cookie. */
export function toggleTheme(cookieName: 'theme' | 'admin_theme') {
	const root = document.documentElement;
	const current =
		root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
	const next = current === 'dark' ? 'light' : 'dark';
	root.dataset.theme = next;
	document.cookie = `${cookieName}=${next}; path=/; max-age=31536000; samesite=lax`;
	return next;
}

export function currentTheme(): 'light' | 'dark' {
	const root = document.documentElement;
	return (root.dataset.theme as 'light' | 'dark' | undefined) ??
		(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
