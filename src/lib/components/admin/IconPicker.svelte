<script lang="ts">
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import X from '#lib/components/icons/X.svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import Spinner from '#lib/components/ui/Spinner.svelte';
	import { api } from '#lib/actions.ts';

	interface Result {
		ref: string;
		label: string;
		svg: string;
	}
	interface Props {
		selected: string;
		total?: number;
		onpick: (ref: string, svg: string, label: string) => void;
		onclose: () => void;
	}
	let { selected, total = 329, onpick, onclose }: Props = $props();

	let q = $state('');
	let results = $state<Result[]>([]);
	let loading = $state(true);
	let message = $state('');
	let panel: HTMLDivElement;
	// On phones the keyboard would cover the icons right away, so it waits for a tap.
	const typing = typeof matchMedia === 'undefined' || !matchMedia('(pointer: coarse)').matches;
	let timer: ReturnType<typeof setTimeout>;
	let request = 0;

	async function search(query: string) {
		const id = ++request;
		loading = true;
		const res = await api<{ results: Result[] }>(`/admin/api/icons?set=fc&limit=120&q=${encodeURIComponent(query)}`, 'GET');
		if (id !== request) return;
		message = res.message;
		results = res.ok ? res.data.results : [];
		loading = false;
	}

	$effect(() => {
		const query = q;
		clearTimeout(timer);
		timer = setTimeout(() => search(query), query ? 150 : 0);
	});

	onMount(() => {
		const outside = (e: PointerEvent) => {
			if (!panel.contains(e.target as Node)) onclose();
		};
		// Defer so the click that opened the picker doesn't close it.
		setTimeout(() => window.addEventListener('pointerdown', outside), 0);
		return () => window.removeEventListener('pointerdown', outside);
	});
</script>

<div
	bind:this={panel}
	class="picker"
	role="dialog"
	aria-label="Choose an icon"
	tabindex="-1"
	onkeydown={(e) => e.key === 'Escape' && onclose()}
	transition:fly={{ y: -6, duration: 160 }}
>
	<div class="top">
		<label class="search">
			<Search size={16} />
			<!-- svelte-ignore a11y_autofocus -->
			<input type="search" placeholder="Search {total} icons" bind:value={q} autofocus={typing} aria-label="Search icons" />
		</label>
		<button class="close" type="button" aria-label="Close" onclick={onclose}><X size={18} /></button>
	</div>

	<div class="grid" role="listbox" aria-label="Icons">
		{#each results as r (r.ref)}
			<button
				type="button"
				role="option"
				class="tile"
				class:selected={r.ref === selected}
				aria-selected={r.ref === selected}
				title={r.label}
				onclick={() => onpick(r.ref, r.svg, r.label)}
			>
				<!-- svg comes from the bundled icon set on the server -->
				{@html r.svg}
			</button>
		{:else}
			<p class="none t-small muted">{loading ? '' : message || 'No icons match. Try another word.'}</p>
		{/each}
		{#if loading && !results.length}<span class="loading"><Spinner /></span>{/if}
	</div>

	<p class="foot t-caption muted">Not here? Use Upload to add your own PNG or SVG.</p>
</div>

<style>
	.picker {
		position: absolute;
		top: calc(100% + 8px);
		right: 0;
		z-index: 30;
		width: 358px;
		max-width: calc(100vw - 32px);
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 14px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
		outline: none;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.search {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 8px;
		height: 36px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		color: var(--text-primary);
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
	.close {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		color: var(--text-primary);
	}
	.close:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.grid {
		position: relative;
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 8px;
		max-height: 200px;
		min-height: 96px;
		overflow-y: auto;
	}
	.tile {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 44px;
		border-radius: 8px;
		background: var(--bg-subtle);
		border: 1.5px solid transparent;
		padding: 0;
		transition:
			border-color 0.12s ease,
			transform 0.12s ease;
	}
	.tile:hover {
		border-color: var(--border-strong);
		transform: translateY(-1px);
	}
	.tile.selected {
		border-color: var(--accent);
	}
	.tile :global(svg) {
		width: 18px;
		height: 18px;
	}
	.none {
		grid-column: 1 / -1;
		padding: 16px 0;
		text-align: center;
	}
	.loading {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}
</style>
