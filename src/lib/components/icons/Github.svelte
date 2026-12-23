<script lang="ts">
	// Exported from the Figma design system (Icon/github).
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
><path d="M12.5 18.33V15C12.61 13.95 12.31 12.9 11.66 12.08C14.16 12.08 16.66 10.41 16.66 7.5C16.73 6.45 16.44 5.43 15.83 4.58C16.06 3.62 16.06 2.62 15.83 1.66C15.83 1.66 15 1.66 13.33 2.91C11.13 2.5 8.86 2.5 6.66 2.91C4.99 1.66 4.16 1.66 4.16 1.66C3.91 2.62 3.91 3.62 4.16 4.58C3.55 5.42 3.26 6.46 3.33 7.5C3.33 10.41 5.83 12.08 8.33 12.08C8 12.49 7.76 12.95 7.62 13.45C7.48 13.95 7.44 14.48 7.49 15V18.33"/><path d="M7.49 15C3.74 16.66 3.33 13.33 1.66 13.33"/></svg>
