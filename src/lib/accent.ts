// Turns one custom accent color into the light and dark values the site uses,
// keeping text readable the same way the preset accents do.

export const HEX = /^#[0-9a-f]{6}$/i;
/** Where the color picker starts when no custom color was chosen yet. */
export const DEFAULT_CUSTOM = '#0d9488';

type RGB = [number, number, number];

// The same as --bg-surface in both themes and the dark --text-primary in app.css.
const PAGE_LIGHT: RGB = [255, 255, 255];
const PAGE_DARK: RGB = [22, 22, 24];
const INK: RGB = [24, 24, 27];

export function toRgb(hex: string): RGB {
	const n = parseInt(hex.slice(1), 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function toHex([r, g, b]: RGB) {
	return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function luminance([r, g, b]: RGB) {
	const f = (v: number) => {
		v /= 255;
		return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Contrast between two colors as WCAG counts it, from 1 (the same) to 21 (black on white). */
export function contrast(a: RGB, b: RGB) {
	const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

function mix(a: RGB, b: RGB, t: number): RGB {
	return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Moves the color toward `target` in small steps until it reaches the contrast asked for. */
function until(color: RGB, target: RGB, against: RGB, ratio: number): RGB {
	for (let t = 0; t <= 1; t += 0.04) {
		const c = mix(color, target, t);
		if (contrast(c, against) >= ratio) return c;
	}
	return target;
}

/** The accent itself, a soft background, a readable text shade, and the text color on top of it. */
export interface AccentVars {
	light: { accent: string; subtle: string; strong: string; on: string };
	dark: { accent: string; subtle: string; strong: string; on: string };
}

/** The accent's shades for both themes. A color too close to the page gets darker or lighter. */
export function accentVars(hex: string): AccentVars {
	const base = toRgb(HEX.test(hex) ? hex : DEFAULT_CUSTOM);
	const on = (c: RGB) => (contrast(c, INK) >= contrast(c, PAGE_LIGHT) ? '#18181b' : '#ffffff');

	const lightAccent = until(base, [0, 0, 0], PAGE_LIGHT, 2);
	const darkAccent = until(base, [255, 255, 255], PAGE_DARK, 6);
	return {
		light: {
			accent: toHex(lightAccent),
			subtle: toHex(mix(base, PAGE_LIGHT, 0.85)),
			strong: toHex(until(base, [0, 0, 0], PAGE_LIGHT, 4.5)),
			on: on(lightAccent)
		},
		dark: {
			accent: toHex(darkAccent),
			subtle: toHex(mix(base, [15, 15, 16], 0.82)),
			strong: toHex(darkAccent),
			on: on(darkAccent)
		}
	};
}

/** The inline CSS variables put on <html> for a custom accent (read by app.css). */
export function accentStyle(hex: string) {
	const { light, dark } = accentVars(hex);
	return [
		`--ca-accent:${light.accent}`,
		`--ca-subtle:${light.subtle}`,
		`--ca-strong:${light.strong}`,
		`--ca-on:${light.on}`,
		`--ca-dark-accent:${dark.accent}`,
		`--ca-dark-subtle:${dark.subtle}`,
		`--ca-dark-strong:${dark.strong}`,
		`--ca-dark-on:${dark.on}`
	].join(';');
}

/** Shows an accent in the open page straight away, the same way the server renders it. */
export function applyAccent(accent: string, custom: string) {
	const root = document.documentElement;
	if (accent === 'amber') delete root.dataset.accent;
	else root.dataset.accent = accent;
	if (accent === 'custom') root.setAttribute('style', accentStyle(custom));
	else root.removeAttribute('style');
}

// HSV, for the picker.
export function hexToHsv(hex: string): [number, number, number] {
	const [r, g, b] = toRgb(hex).map((v) => v / 255);
	const max = Math.max(r, g, b);
	const d = max - Math.min(r, g, b);
	let h = 0;
	if (d) {
		if (max === r) h = ((g - b) / d) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h *= 60;
		if (h < 0) h += 360;
	}
	return [h, max ? d / max : 0, max];
}

export function hsvToHex(h: number, s: number, v: number) {
	const f = (n: number) => {
		const k = (n + h / 60) % 6;
		return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
	};
	return toHex([f(5) * 255, f(3) * 255, f(1) * 255]);
}
