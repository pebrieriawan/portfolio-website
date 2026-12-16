<script lang="ts">
	// Exported from the Figma design system (Icon/grip).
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
><path d="M8.33 10C8.33 10.46 7.96 10.83 7.49 10.83C7.03 10.83 6.66 10.46 6.66 10C6.66 9.53 7.03 9.16 7.49 9.16C7.96 9.16 8.33 9.53 8.33 10Z"/><path d="M8.33 4.16C8.33 4.62 7.96 4.99 7.49 4.99C7.03 4.99 6.66 4.62 6.66 4.16C6.66 3.7 7.03 3.33 7.49 3.33C7.96 3.33 8.33 3.7 8.33 4.16Z"/><path d="M8.33 15.83C8.33 16.29 7.96 16.66 7.49 16.66C7.03 16.66 6.66 16.29 6.66 15.83C6.66 15.37 7.03 15 7.49 15C7.96 15 8.33 15.37 8.33 15.83Z"/><path d="M13.33 10C13.33 10.46 12.96 10.83 12.5 10.83C12.03 10.83 11.66 10.46 11.66 10C11.66 9.53 12.03 9.16 12.5 9.16C12.96 9.16 13.33 9.53 13.33 10Z"/><path d="M13.33 4.16C13.33 4.62 12.96 4.99 12.5 4.99C12.03 4.99 11.66 4.62 11.66 4.16C11.66 3.7 12.03 3.33 12.5 3.33C12.96 3.33 13.33 3.7 13.33 4.16Z"/><path d="M13.33 15.83C13.33 16.29 12.96 16.66 12.5 16.66C12.03 16.66 11.66 16.29 11.66 15.83C11.66 15.37 12.03 15 12.5 15C12.96 15 13.33 15.37 13.33 15.83Z"/></svg>
