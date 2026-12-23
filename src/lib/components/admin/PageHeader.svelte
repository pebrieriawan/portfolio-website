<script lang="ts">
	import type { Snippet } from 'svelte';
	let { title, subtitle = '', actions }: { title: string; subtitle?: string; actions?: Snippet } = $props();
</script>

<header class="ph">
	<div class="text">
		<h1 class="t-h2">{title}</h1>
		{#if subtitle}<p class="t-small secondary">{subtitle}</p>{/if}
	</div>
	{#if actions}<div class="actions">{@render actions()}</div>{/if}
</header>

<style>
	.ph {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	.actions {
		display: flex;
		gap: 12px;
		flex-wrap: wrap;
	}
	.text p {
		text-wrap: pretty;
	}
	/* The buttons stay on the right; the line under the title wraps instead. */
	@media (min-width: 761px) {
		.ph {
			flex-wrap: nowrap;
		}
		.actions {
			flex: none;
		}
	}
	/* On phones the line under the title wraps into two balanced lines. */
	@media (max-width: 760px) {
		/* The buttons sit on their own row under the title. */
		.text {
			flex: 1 1 100%;
		}
		.actions {
			flex-direction: column;
			align-items: flex-start;
			gap: 8px;
		}
		/* Nothing but a Save button that moved to the Save bar: no empty row. */
		.actions:not(:has(> :global(:not(.hide-phone)))) {
			display: none;
		}
		.text p {
			max-width: 240px;
		}
	}
</style>
