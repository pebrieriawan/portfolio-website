<script lang="ts">
	// Exported from the Figma design system (Icon/file-text).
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
><path d="M12.5 1.66H5C4.55 1.66 4.13 1.84 3.82 2.15C3.5 2.46 3.33 2.89 3.33 3.33V16.66C3.33 17.1 3.5 17.53 3.82 17.84C4.13 18.15 4.55 18.33 5 18.33H15C15.44 18.33 15.86 18.15 16.17 17.84C16.49 17.53 16.66 17.1 16.66 16.66V5.83L12.5 1.66Z"/><path d="M11.66 1.66V5C11.66 5.44 11.84 5.86 12.15 6.17C12.46 6.49 12.89 6.66 13.33 6.66H16.66"/><path d="M8.33 7.5H6.66"/><path d="M13.33 10.83H6.66"/><path d="M13.33 14.16H6.66"/></svg>
