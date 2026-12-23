<script lang="ts">
	import { fly } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import CircleCheck from '#lib/components/icons/CircleCheck.svelte';
	import Download from '#lib/components/icons/Download.svelte';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import { toasts } from '#lib/toast.svelte.ts';
</script>

<div class="toaster" role="status" aria-live="polite">
	{#each toasts as t (t.id)}
		<div class="toast" animate:flip={{ duration: 200 }} transition:fly={{ y: 12, duration: 220 }}>
			{#if t.tone === 'error'}
				<CircleAlert size={18} strokeWidth={2} class="danger" />
			{:else if t.tone === 'download'}
				<Download size={18} class="accent" />
			{:else}
				<CircleCheck size={18} class="accent" />
			{/if}
			<span>{t.message}</span>
		</div>
	{/each}
</div>

<style>
	.toaster {
		position: fixed;
		right: 24px;
		bottom: 24px;
		z-index: 100;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 8px;
		pointer-events: none;
	}
	.toast {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		padding: 10px 16px 10px 14px;
		border-radius: 10px;
		background: var(--bg-inverse);
		color: var(--text-inverse);
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
		box-shadow: var(--shadow-pop);
		pointer-events: auto;
	}
	.toast span {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.toast :global(.accent) {
		color: var(--accent);
		flex: none;
	}
	.toast :global(.danger) {
		color: #f87171;
		flex: none;
	}
	@media (max-width: 640px) {
		.toaster {
			left: 16px;
			right: 16px;
			bottom: calc(24px + env(safe-area-inset-bottom));
			align-items: center;
		}
	}
	/* Above the Save bar on phones, so Cancel and Save stay in reach. */
	@media (max-width: 760px) {
		:global(body:has([data-save-bar])) .toaster {
			bottom: calc(69px + 12px);
		}
	}
</style>
