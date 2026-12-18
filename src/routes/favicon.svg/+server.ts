import { getSettings } from '#lib/server/settings.ts';
import type { Accent } from '#lib/types.ts';
import { accentVars } from '#lib/accent.ts';

/** The ">" from the logo as the tab icon, in the accent color from Settings. Same colors as app.css.
 * The shape is the Geist Mono ">" glyph (weight 500) the header logo uses, scaled to the icon.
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

export async function GET() {
	const { theme } = await getSettings();
	const custom = theme.accent === 'custom' ? accentVars(theme.customAccent) : null;
	const [light, dark] = custom
		? [custom.light.accent, custom.dark.accent]
		: (COLORS[theme.accent as Exclude<Accent, 'custom'>] ?? COLORS.amber);
	const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<style>path{fill:${light}}@media (prefers-color-scheme:dark){path{fill:${dark}}}</style>
<path d="M4.73 31L4.73 25.32L27.44 15.34L27.44 16.66L4.73 6.68L4.73 1L31 12.53L31 19.47Z"/>
</svg>`;
	return new Response(body, {
		headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=300' }
	});
}
