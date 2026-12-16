<script lang="ts">
	// Exported from the Figma design system (Icon/user).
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
><path d="M15.83 17.5V15.83C15.83 14.94 15.48 14.1 14.85 13.47C14.23 12.85 13.38 12.5 12.5 12.5H7.49C6.61 12.5 5.76 12.85 5.14 13.47C4.51 14.1 4.16 14.94 4.16 15.83V17.5"/><path d="M13.33 5.83C13.33 7.67 11.84 9.16 9.99 9.16C8.15 9.16 6.66 7.67 6.66 5.83C6.66 3.99 8.15 2.5 9.99 2.5C11.84 2.5 13.33 3.99 13.33 5.83Z"/></svg>
