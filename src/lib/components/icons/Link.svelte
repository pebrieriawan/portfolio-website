<script lang="ts">
	// Exported from the Figma design system (Icon/link).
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
><path d="M8.33 10.83C8.69 11.31 9.14 11.7 9.67 11.99C10.19 12.28 10.77 12.45 11.37 12.49C11.96 12.53 12.56 12.45 13.12 12.24C13.68 12.03 14.19 11.7 14.61 11.28L17.11 8.78C17.87 7.99 18.29 6.94 18.28 5.85C18.27 4.76 17.83 3.71 17.06 2.94C16.29 2.16 15.24 1.73 14.15 1.72C13.06 1.71 12.01 2.13 11.22 2.89L9.79 4.31"/><path d="M11.66 9.16C11.3 8.68 10.85 8.29 10.32 8C9.8 7.71 9.22 7.54 8.62 7.5C8.03 7.46 7.43 7.54 6.87 7.75C6.31 7.96 5.8 8.29 5.38 8.71L2.88 11.21C2.12 12 1.7 13.05 1.71 14.14C1.72 15.24 2.16 16.28 2.93 17.05C3.7 17.83 4.75 18.26 5.84 18.27C6.93 18.28 7.98 17.86 8.77 17.1L10.2 15.68"/></svg>
