<script lang="ts">
	// Exported from the Figma design system (Icon/mail).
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
><path d="M3.33 3.33H16.66C17.58 3.33 18.33 4.07 18.33 4.99V15C18.33 15.92 17.58 16.66 16.66 16.66H3.33C2.41 16.66 1.66 15.92 1.66 15V4.99C1.66 4.07 2.41 3.33 3.33 3.33Z"/><path d="M18.33 5.83L10.85 10.58C10.6 10.74 10.3 10.83 10 10.83C9.69 10.83 9.39 10.74 9.14 10.58L1.66 5.83"/></svg>
