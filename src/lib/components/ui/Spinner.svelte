<script lang="ts">
	// Geometry from the Figma design system (Icon/spinner), turning.
	let { size = 16 }: { size?: number } = $props();
</script>

<svg class="spinner" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
	<circle opacity="0.25" cx="10" cy="10" r="6.5" />
	<path d="M10 3.5a6.5 6.5 0 0 1 6.5 6.5" />
</svg>

<style>
	.spinner {
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation-duration: 2.4s;
		}
	}
</style>
