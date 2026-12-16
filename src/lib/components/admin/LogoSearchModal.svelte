<script lang="ts">
	import { untrack } from 'svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Spinner from '#lib/components/ui/Spinner.svelte';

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
	let busy = $state<string | null>(null);
	let request = 0;
	let timer: ReturnType<typeof setTimeout>;

	$effect(() => {
		const query = q;
		clearTimeout(timer);
		timer = setTimeout(async () => {
			const id = ++request;
			loading = true;
			const res = await fetch(`/admin/api/icons?set=logos&limit=50&q=${encodeURIComponent(query)}`);
			const data = await res.json();
			if (id !== request) return;
			results = data.results;
			total = data.total;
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
		<Search size={16} />
		<input type="search" placeholder="Search logos, e.g. Python" bind:value={q} aria-label="Search logos" />
	</label>
	<p class="t-caption muted count">
		{#if loading}Searching...{:else}{total.toLocaleString('en-US')} {total === 1 ? 'result' : 'results'} from SVG Logos{/if}
	</p>
	<ul class="list">
		{#each results as r (r.ref)}
			{@const added = taken.includes(r.ref)}
			<li class="item">
				<span class="logo">{@html r.svg}</span>
				<span class="label">{r.label}</span>
				{#if added}
					<span class="added t-caption"><Check size={14} /> Added</span>
				{:else}
					<Button size="sm" loading={busy === r.ref} onclick={() => pick(r)}>
						{#if busy !== r.ref}<Plus size={14} />{/if}
						{actionLabel}
					</Button>
				{/if}
			</li>
		{:else}
			{#if !loading}<li class="none t-small muted">No logos match. Try another word.</li>{/if}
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
		color: var(--text-muted);
		transition: border-color 0.15s ease;
	}
	.search:focus-within {
		border-color: var(--accent);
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
	.count {
		margin-top: -8px;
	}
	.list {
		display: flex;
		flex-direction: column;
		max-height: 320px;
		overflow-y: auto;
		margin: -4px 0 0;
		padding: 0;
		list-style: none;
		border: 1px solid var(--border-default);
		border-radius: 10px;
	}
	.item {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
		padding: 8px 12px;
		border-bottom: 1px solid var(--border-default);
	}
	.item:last-child {
		border-bottom: 0;
	}
	.logo {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		padding: 7px;
		border-radius: 8px;
		background: var(--bg-subtle);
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
	.added {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		color: var(--text-muted);
		padding: 0 8px;
	}
	.none {
		display: flex;
		justify-content: center;
		padding: 28px 12px;
		color: var(--text-muted);
	}
</style>
