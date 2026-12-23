<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fly } from 'svelte/transition';

	// On phones the Save button moves from the page header to a bar at the bottom of the screen,
	// so it stays in reach on long pages. Desktop keeps the button in the header.
	let { show = true, children }: { show?: boolean; children: Snippet } = $props();
</script>

{#if show}
	<div class="spacer" aria-hidden="true"></div>
	<div class="bar" data-save-bar transition:fly={{ y: 69, duration: 200 }}>
		{@render children()}
	</div>
{/if}

<style>
	.spacer,
	.bar {
		display: none;
	}
	@media (max-width: 760px) {
		.spacer {
			display: block;
			/* The bar's 69px, less the gap above this spacer. */
			height: 49px;
		}
		.bar {
			position: fixed;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 30;
			display: flex;
			gap: 8px;
			padding: 12px 16px max(20px, env(safe-area-inset-bottom));
			background: var(--bg-surface);
			border-top: 1px solid var(--border-default);
		}
		.bar :global(.btn) {
			flex: 1 1 0;
		}
	}
</style>
