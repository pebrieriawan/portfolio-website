<script lang="ts">
	// Exported from the Figma design system (Icon/pencil).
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
><path d="M17.64 5.67C18.08 5.23 18.33 4.63 18.33 4.01C18.33 3.39 18.08 2.79 17.64 2.35C17.2 1.91 16.6 1.66 15.98 1.66C15.36 1.66 14.76 1.91 14.32 2.35L3.2 13.47C3 13.67 2.86 13.9 2.78 14.17L1.68 17.79C1.66 17.86 1.66 17.94 1.67 18.01C1.69 18.09 1.73 18.15 1.78 18.21C1.84 18.26 1.9 18.3 1.98 18.32C2.05 18.33 2.13 18.33 2.2 18.31L5.83 17.21C6.09 17.13 6.32 16.99 6.52 16.8L17.64 5.67Z"/><path d="M12.5 4.16L15.83 7.5"/></svg>
