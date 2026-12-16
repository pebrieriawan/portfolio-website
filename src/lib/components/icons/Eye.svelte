<script lang="ts">
	// Exported from the Figma design system (Icon/eye).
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
><path d="M1.71 10.29C1.64 10.1 1.64 9.89 1.71 9.71C2.39 8.06 3.54 6.66 5.01 5.68C6.49 4.69 8.22 4.16 10 4.16C11.77 4.16 13.5 4.69 14.98 5.68C16.45 6.66 17.6 8.06 18.28 9.71C18.35 9.89 18.35 10.1 18.28 10.29C17.6 11.93 16.45 13.33 14.98 14.31C13.5 15.3 11.77 15.83 10 15.83C8.22 15.83 6.49 15.3 5.01 14.31C3.54 13.33 2.39 11.93 1.71 10.29Z"/><path d="M12.5 10C12.5 11.38 11.38 12.5 10 12.5C8.61 12.5 7.5 11.38 7.5 10C7.5 8.61 8.61 7.5 10 7.5C11.38 7.5 12.5 8.61 12.5 10Z"/></svg>
