<script lang="ts">
	// Exported from the Figma design system (Icon/trash).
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
><path d="M2.5 5H17.5"/><path d="M15.83 5V16.66C15.83 17.5 15 18.33 14.16 18.33H5.83C4.99 18.33 4.16 17.5 4.16 16.66V5"/><path d="M6.66 5V3.33C6.66 2.5 7.49 1.66 8.33 1.66H11.66C12.5 1.66 13.33 2.5 13.33 3.33V5"/><path d="M8.33 9.16V14.16"/><path d="M11.66 9.16V14.16"/></svg>
