<script lang="ts">
	// Exported from the Figma design system (Icon/image).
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
><path d="M4.16 2.5H15.83C16.75 2.5 17.5 3.24 17.5 4.16V15.83C17.5 16.75 16.75 17.5 15.83 17.5H4.16C3.24 17.5 2.5 16.75 2.5 15.83V4.16C2.5 3.24 3.24 2.5 4.16 2.5Z"/><path d="M9.16 7.49C9.16 8.42 8.42 9.16 7.49 9.16C6.57 9.16 5.83 8.42 5.83 7.49C5.83 6.57 6.57 5.83 7.49 5.83C8.42 5.83 9.16 6.57 9.16 7.49Z"/><path d="M17.5 12.5L14.92 9.92C14.61 9.61 14.19 9.44 13.75 9.44C13.3 9.44 12.88 9.61 12.57 9.92L5 17.5"/></svg>
