<script lang="ts">
	// Exported from the Figma design system (Icon/lock).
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
><path d="M4.16 9.16H15.83C16.75 9.16 17.5 9.91 17.5 10.83V16.66C17.5 17.58 16.75 18.33 15.83 18.33H4.16C3.24 18.33 2.5 17.58 2.5 16.66V10.83C2.5 9.91 3.24 9.16 4.16 9.16Z"/><path d="M5.83 9.16V5.83C5.83 4.72 6.27 3.66 7.05 2.88C7.83 2.1 8.89 1.66 9.99 1.66C11.1 1.66 12.16 2.1 12.94 2.88C13.72 3.66 14.16 4.72 14.16 5.83V9.16"/></svg>
