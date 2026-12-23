<script lang="ts">
	// Exported from the Figma design system (Icon/layout-dashboard).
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
><path d="M3.33 2.5H7.5C7.96 2.5 8.33 2.87 8.33 3.33V9.16C8.33 9.62 7.96 10 7.5 10H3.33C2.87 10 2.5 9.62 2.5 9.16V3.33C2.5 2.87 2.87 2.5 3.33 2.5Z"/><path d="M12.5 2.5H16.66C17.12 2.5 17.5 2.87 17.5 3.33V5.83C17.5 6.29 17.12 6.66 16.66 6.66H12.5C12.03 6.66 11.66 6.29 11.66 5.83V3.33C11.66 2.87 12.03 2.5 12.5 2.5Z"/><path d="M12.5 10H16.66C17.12 10 17.5 10.37 17.5 10.83V16.66C17.5 17.12 17.12 17.5 16.66 17.5H12.5C12.03 17.5 11.66 17.12 11.66 16.66V10.83C11.66 10.37 12.03 10 12.5 10Z"/><path d="M3.33 13.33H7.5C7.96 13.33 8.33 13.7 8.33 14.16V16.66C8.33 17.12 7.96 17.5 7.5 17.5H3.33C2.87 17.5 2.5 17.12 2.5 16.66V14.16C2.5 13.7 2.87 13.33 3.33 13.33Z"/></svg>
