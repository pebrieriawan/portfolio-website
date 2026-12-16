<script lang="ts">
	// Exported from the Figma design system (Icon/search).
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
><path d="M15.83 9.16C15.83 12.84 12.84 15.83 9.16 15.83C5.48 15.83 2.5 12.84 2.5 9.16C2.5 5.48 5.48 2.5 9.16 2.5C12.84 2.5 15.83 5.48 15.83 9.16Z"/><path d="M17.5 17.5L13.91 13.91"/></svg>
