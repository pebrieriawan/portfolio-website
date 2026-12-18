import { createHash } from 'node:crypto';
import type { Accent, Settings } from '#lib/types.ts';
import { accentVars } from '#lib/accent.ts';

/** The ">" from the logo as the tab icon, in the accent color from Settings. Same colors as app.css.
 * The shape is the Geist Mono ">" glyph (weight 500) the header logo uses, scaled to 20 of the 32 units so it has room around it.
 * It sits against the right edge so it stays close to the tab title. */
const COLORS: Record<Exclude<Accent, 'custom'>, [light: string, dark: string]> = {
	amber: ['#f59e0b', '#fbbf24'],
	blue: ['#3b82f6', '#60a5fa'],
	green: ['#22c55e', '#4ade80'],
	rose: ['#f43f5e', '#fb7185'],
	violet: ['#8b5cf6', '#a78bfa'],
	orange: ['#f97316', '#fb923c'],
	fuchsia: ['#d946ef', '#e879f9'],
	teal: ['#14b8a6', '#2dd4bf']
};

export function faviconSvg(theme: Settings['theme']): string {
	const custom = theme.accent === 'custom' ? accentVars(theme.customAccent) : null;
	const [light, dark] = custom
		? [custom.light.accent, custom.dark.accent]
		: (COLORS[theme.accent as Exclude<Accent, 'custom'>] ?? COLORS.amber);
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<style>path{fill:${light}}@media (prefers-color-scheme:dark){path{fill:${dark}}}</style>
<path d="M13.49 26L13.49 22.21L28.63 15.56L28.63 16.44L13.49 9.79L13.49 6L31 13.69L31 18.31Z"/>
</svg>`;
}

/** A short hash of the icon itself. It goes in the icon's link, so browsers fetch
 * the icon again whenever its shape or color changes instead of showing an old copy. */
export function faviconVersion(theme: Settings['theme']): string {
	return createHash('sha1').update(faviconSvg(theme)).digest('hex').slice(0, 8);
}
