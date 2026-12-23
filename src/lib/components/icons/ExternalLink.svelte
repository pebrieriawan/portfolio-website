<script lang="ts">
	// Exported from the Figma design system (Icon/external-link).
	import type { SVGAttributes } from 'svelte/elements';
	let { size = 20, strokeWidth = 1.42, ...rest }: SVGAttributes<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string } = $props();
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
><path d="M9.16 2.5H6.66C5.56 2.5 4.5 2.93 3.72 3.72C2.93 4.5 2.5 5.56 2.5 6.66V13.33C2.5 14.43 2.93 15.49 3.72 16.27C4.5 17.06 5.56 17.5 6.66 17.5H13.33C14.43 17.5 15.49 17.06 16.27 16.27C17.06 15.49 17.5 14.43 17.5 13.33V11.04"/><path d="M13.79 2.5H16.04C16.42 2.5 16.79 2.65 17.07 2.92C17.34 3.2 17.5 3.57 17.5 3.95V6.66"/><path d="M17.06 2.93L9.58 11.04"/></svg>
