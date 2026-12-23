<script lang="ts">
	// Exported from the Figma design system (Icon/alert-triangle).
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
><path d="M18.1 15L11.44 3.33C11.29 3.07 11.08 2.86 10.83 2.71C10.57 2.56 10.28 2.48 9.99 2.48C9.69 2.48 9.4 2.56 9.15 2.71C8.89 2.86 8.68 3.07 8.54 3.33L1.87 15C1.72 15.25 1.65 15.54 1.65 15.83C1.65 16.13 1.73 16.41 1.87 16.67C2.02 16.92 2.23 17.13 2.49 17.28C2.75 17.42 3.03 17.5 3.33 17.5H16.66C16.95 17.49 17.24 17.42 17.49 17.27C17.75 17.12 17.96 16.91 18.1 16.66C18.25 16.41 18.33 16.12 18.33 15.83C18.33 15.54 18.25 15.25 18.1 15Z"/><path d="M10 7.5V10.83"/><path d="M10 14.16H10"/></svg>
