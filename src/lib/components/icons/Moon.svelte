<script lang="ts">
	// Exported from the Figma design system (Icon/moon).
	import type { SVGAttributes } from 'svelte/elements';
	let { size = 20, strokeWidth = 2, ...rest }: SVGAttributes<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 20 20"
	fill="none"
	stroke="currentColor"
	stroke-width={strokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	{...rest}
><path d="M10 2.5C9 3.49 8.44 4.84 8.44 6.25C8.44 7.65 9 9 10 10C10.99 10.99 12.34 11.55 13.75 11.55C15.15 11.55 16.5 10.99 17.5 10C17.5 11.48 17.06 12.93 16.23 14.16C15.41 15.4 14.24 16.36 12.87 16.92C11.49 17.49 9.99 17.64 8.53 17.35C7.08 17.06 5.74 16.35 4.69 15.3C3.64 14.25 2.93 12.91 2.64 11.46C2.35 10 2.5 8.5 3.07 7.12C3.63 5.75 4.59 4.58 5.83 3.76C7.06 2.93 8.51 2.5 10 2.5Z"/></svg>
