<script lang="ts">
	// Exported from the Figma design system (Icon/folder).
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
><path d="M16.66 16.66C17.1 16.66 17.53 16.49 17.84 16.17C18.15 15.86 18.33 15.44 18.33 15V6.66C18.33 6.22 18.15 5.8 17.84 5.48C17.53 5.17 17.1 5 16.66 5H10.08C9.8 5 9.52 4.93 9.28 4.8C9.03 4.67 8.82 4.48 8.67 4.25L7.99 3.25C7.84 3.01 7.64 2.83 7.39 2.69C7.15 2.56 6.88 2.5 6.6 2.5H3.33C2.89 2.5 2.46 2.67 2.15 2.98C1.84 3.3 1.66 3.72 1.66 4.16V15C1.66 15.44 1.84 15.86 2.15 16.17C2.46 16.49 2.89 16.66 3.33 16.66H16.66Z"/></svg>
