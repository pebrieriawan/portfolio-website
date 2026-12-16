<script lang="ts">
	// Exported from the Figma design system (Icon/sun).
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
><path d="M13.33 10C13.33 11.84 11.84 13.33 9.99 13.33C8.15 13.33 6.66 11.84 6.66 10C6.66 8.15 8.15 6.66 9.99 6.66C11.84 6.66 13.33 8.15 13.33 10Z"/><path d="M10 1.66V3.33"/><path d="M10 16.66V18.33"/><path d="M4.1 4.1L5.28 5.28"/><path d="M14.71 14.71L15.89 15.89"/><path d="M1.66 10H3.33"/><path d="M16.66 10H18.33"/><path d="M5.28 14.71L4.1 15.89"/><path d="M15.89 4.1L14.71 5.28"/></svg>
