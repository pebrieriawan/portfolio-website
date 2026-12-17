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
><path d="M11 7l6 6" /><path d="M4 16 15.7 4.3q.7-.7 1.4 0l2.6 2.6q.7.7 0 1.4L8 20H4z" /></svg>
