<script lang="ts">
	// Exported from the Figma design system (Icon/refresh).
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
><path d="M2.5 10C2.5 8.01 3.29 6.1 4.69 4.69C6.1 3.29 8.01 2.5 10 2.5C12.09 2.5 14.1 3.32 15.61 4.78L17.5 6.66"/><path d="M17.5 2.5V6.66H13.33"/><path d="M17.5 10C17.5 11.98 16.7 13.89 15.3 15.3C13.89 16.7 11.98 17.5 10 17.5C7.9 17.49 5.89 16.67 4.38 15.21L2.5 13.33"/><path d="M6.66 13.33H2.5V17.5"/></svg>
