<script lang="ts">
	import type { Snippet } from 'svelte';
	interface Props {
		title?: string;
		description?: string;
		actions?: Snippet;
		children?: Snippet;
		flush?: boolean;
		/** Space between the heading and what's under it. */
		gap?: number;
	}
	let { title = '', description = '', actions, children, flush = false, gap = 16 }: Props = $props();
</script>

<section class="card" class:flush style:gap={flush ? undefined : `${gap}px`}>
	{#if title || actions}
		<header class="head">
			<div class="text">
				{#if title}<h2 class="t-h3">{title}</h2>{/if}
				{#if description}<p class="t-small secondary">{description}</p>{/if}
			</div>
			{#if actions}<div class="actions">{@render actions()}</div>{/if}
		</header>
	{/if}
	{@render children?.()}
</section>

<style>
	.card {
		display: flex;
		flex-direction: column;
		padding: 20px;
		border-radius: 12px;
		background: var(--bg-surface);
		border: 1px solid var(--border-card);
		box-shadow: var(--shadow-card);
		min-width: 0;
	}
	.card.flush {
		padding: 0;
		gap: 0;
		overflow: hidden;
	}
	.flush .head {
		padding: 20px 20px 16px;
	}
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	.actions {
		display: flex;
		gap: 8px;
		flex: none;
	}
</style>
