<script lang="ts">
	// Icon/eyedropper from the Figma design system: a pen-shaped dropper with a collar.
	import type { SVGAttributes } from 'svelte/elements';
	let { size = 20, strokeWidth = 2, ...rest }: SVGAttributes<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={strokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	{...rest}
><path d="m11 7 6 6" /><path d="m13.5 9.5-8.2 8.2V20h2.3l8.2-8.2" /><path d="m14 8 2.6-2.6a1.8 1.8 0 0 1 2.5 0l.5.5a1.8 1.8 0 0 1 0 2.5L17 11" /></svg>
