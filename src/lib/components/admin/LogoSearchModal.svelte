<script lang="ts">
	import { untrack } from 'svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Spinner from '#lib/components/ui/Spinner.svelte';
	import { api } from '#lib/actions.ts';

	interface Result {
		ref: string;
		label: string;
		svg: string;
	}
	interface Props {
		title: string;
		count: number;
		/** Icons already in use, shown as added. */
		taken?: string[];
		actionLabel?: string;
		initialQuery?: string;
		onpick: (r: Result) => Promise<void> | void;
		onclose: () => void;
	}
	let { title, count, taken = [], actionLabel = 'Add', initialQuery = '', onpick, onclose }: Props = $props();

	let q = $state(untrack(() => initialQuery));
	let results = $state<Result[]>([]);
	let total = $state(0);
	let loading = $state(true);
	let message = $state('');
	let busy = $state<string | null>(null);
	let request = 0;
	let timer: ReturnType<typeof setTimeout>;

	$effect(() => {
		const query = q;
		clearTimeout(timer);
		timer = setTimeout(async () => {
			const id = ++request;
			loading = true;
			const res = await api<{ results: Result[]; total: number }>(
				`/admin/api/icons?set=logos&limit=50&q=${encodeURIComponent(query)}`,
				'GET'
			);
			if (id !== request) return;
			message = res.message;
			results = res.ok ? res.data.results : [];
			total = res.ok ? res.data.total : 0;
			loading = false;
		}, query ? 150 : 0);
	});

	async function pick(r: Result) {
		busy = r.ref;
		await onpick(r);
		busy = null;
	}
</script>

<Modal {title} description="Search {count.toLocaleString('en-US')} colored logos from SVG Logos." width={480} {onclose}>
	<label class="search">
		<input type="search" placeholder="Search logos, e.g. Python" bind:value={q} aria-label="Search logos" />
	</label>
	<p class="t-caption muted count">
		{#if loading}Searching...{:else}{total.toLocaleString('en-US')} {total === 1 ? 'result' : 'results'} from SVG Logos{/if}
	</p>
	<ul class="list">
		{#each results as r (r.ref)}
			{@const added = taken.includes(r.ref)}
			<li>
				<button type="button" class="item" disabled={added || !!busy} onclick={() => pick(r)}>
					<span class="logo">{@html r.svg}</span>
					<span class="label">{r.label}</span>
					<span class="add t-caption-medium">
						{#if added}<Check size={14} /> Added
						{:else}
							{#if busy === r.ref}<Spinner size={14} />{:else}<Plus size={14} />{/if}
							{actionLabel}
						{/if}
					</span>
				</button>
			</li>
		{:else}
			{#if !loading}<li class="none t-small muted">{message || 'No logos match. Try another word.'}</li>{/if}
		{/each}
		{#if loading && !results.length}<li class="none"><Spinner /></li>{/if}
	</ul>
</Modal>

<style>
	.search {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		transition: border-color 0.15s ease;
	}
	.search:focus-within {
		border-color: var(--accent);
		box-shadow: inset 0 0 0 0.5px var(--accent);
	}
	.search input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: none;
		background: transparent;
		font-size: 13px;
		color: var(--text-primary);
	}
	.list {
		display: flex;
		flex-direction: column;
		gap: 4px;
		max-height: max(188px, min(332px, 42vh));
		overflow-y: auto;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* The whole row adds the logo, so it's easy to tap. */
	.item {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 44px;
		padding: 0 12px;
		border-radius: 8px;
		background: var(--bg-subtle);
		text-align: left;
		transition: background-color 0.15s ease;
	}
	.item:hover:not(:disabled) {
		background: color-mix(in srgb, var(--bg-subtle) 60%, var(--border-default));
	}
	.item:disabled {
		cursor: default;
	}
	.item:focus-visible {
		outline-offset: -2px;
	}
	.logo {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 16px;
		height: 16px;
		color: var(--text-primary);
		flex: none;
	}
	.logo :global(svg) {
		width: 100%;
		height: 100%;
	}
	.label {
		flex: 1;
		min-width: 0;
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.add {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		flex: none;
		color: var(--text-secondary);
	}
	.item:not(:disabled) .add :global(svg) {
		color: var(--text-primary);
	}
	.none {
		display: flex;
		justify-content: center;
		padding: 28px 12px;
		color: var(--text-muted);
	}
</style>
