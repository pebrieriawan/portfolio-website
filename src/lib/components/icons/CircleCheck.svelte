<script lang="ts">
	// Exported from the Figma design system (Icon/circle-check).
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
><path d="M18.33 10C18.33 14.6 14.6 18.33 10 18.33C5.39 18.33 1.66 14.6 1.66 10C1.66 5.39 5.39 1.66 10 1.66C14.6 1.66 18.33 5.39 18.33 10Z"/><path d="M7.5 9.99L9.16 11.66L12.5 8.33"/></svg>
