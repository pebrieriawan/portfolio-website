<script lang="ts">
	// Exported from the Figma design system (Icon/log-out).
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
><path d="M7.5 17.5H4.16C3.72 17.5 3.3 17.32 2.98 17.01C2.67 16.69 2.5 16.27 2.5 15.83V4.16C2.5 3.72 2.67 3.3 2.98 2.98C3.3 2.67 3.72 2.5 4.16 2.5H7.5"/><path d="M13.33 14.16L17.5 9.99L13.33 5.83"/><path d="M17.5 10H7.5"/></svg>
