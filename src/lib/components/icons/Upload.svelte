<script lang="ts">
	// Exported from the Figma design system (Icon/upload).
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
><path d="M17.5 12.5V15.83C17.5 16.27 17.32 16.69 17.01 17.01C16.69 17.32 16.27 17.5 15.83 17.5H4.16C3.72 17.5 3.3 17.32 2.98 17.01C2.67 16.69 2.5 16.27 2.5 15.83V12.5"/><path d="M14.16 6.66L10 2.5L5.83 6.66"/><path d="M10 2.5V12.5"/></svg>
