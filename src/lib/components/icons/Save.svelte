<script lang="ts">
	// Exported from the Figma design system (Icon/save).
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
><path d="M12.66 2.5C13.1 2.5 13.52 2.68 13.83 3L17 6.16C17.31 6.47 17.49 6.89 17.5 7.33V15.83C17.5 16.27 17.32 16.69 17.01 17.01C16.69 17.32 16.27 17.5 15.83 17.5H4.16C3.72 17.5 3.3 17.32 2.98 17.01C2.67 16.69 2.5 16.27 2.5 15.83V4.16C2.5 3.72 2.67 3.3 2.98 2.98C3.3 2.67 3.72 2.5 4.16 2.5H12.66Z"/><path d="M14.16 17.5V11.66C14.16 11.44 14.07 11.23 13.92 11.07C13.76 10.92 13.55 10.83 13.33 10.83H6.66C6.44 10.83 6.23 10.92 6.07 11.07C5.92 11.23 5.83 11.44 5.83 11.66V17.5"/><path d="M5.83 2.5V5.83C5.83 6.05 5.92 6.26 6.07 6.42C6.23 6.57 6.44 6.66 6.66 6.66H12.5"/></svg>
