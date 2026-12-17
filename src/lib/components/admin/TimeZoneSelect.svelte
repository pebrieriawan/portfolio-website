<script lang="ts">
	import { fly } from 'svelte/transition';
	import ChevronDown from '#lib/components/icons/ChevronDown.svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import { COMMON_ZONES, allZones, offsetLabel } from '#lib/timezones.ts';

	interface Props {
		value: string;
		name: string;
		label: string;
		error?: string;
	}
	let { value = $bindable(), name, label, error }: Props = $props();

	const id = $props.id();
	let open = $state(false);
	let q = $state('');
	let active = $state(0);
	let wrap = $state<HTMLDivElement>();
	let search = $state<HTMLInputElement>();
	let trigger = $state<HTMLButtonElement>();
	let list = $state<HTMLDivElement>();

	const zones = allZones();
	const norm = (s: string) => s.toLowerCase().replace(/[_/]/g, ' ');
	const shown = $derived.by(() => {
		const query = norm(q.trim());
		if (!query) return COMMON_ZONES.includes(value) ? COMMON_ZONES : [value, ...COMMON_ZONES];
		return zones.filter((z) => norm(z).includes(query)).slice(0, 50);
	});

	function toggle() {
		if (open) return close();
		open = true;
		q = '';
		active = Math.max(0, shown.indexOf(value));
		setTimeout(() => search?.focus(), 0);
	}

	function close(focus = false) {
		open = false;
		if (focus) trigger?.focus();
	}

	function choose(z: string) {
		value = z;
		close(true);
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			close(true);
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const n = shown.length;
			if (!n) return;
			active = (active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
			list?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
		} else if (e.key === 'Enter') {
			e.preventDefault();
			if (shown[active]) choose(shown[active]);
		} else if (e.key === 'Tab') {
			close();
		}
	}

	$effect(() => {
		if (!open) return;
		const away = (e: PointerEvent) => {
			if (wrap && !wrap.contains(e.target as Node)) close();
		};
		document.addEventListener('pointerdown', away);
		return () => document.removeEventListener('pointerdown', away);
	});
</script>

<div class="field" bind:this={wrap}>
	<span class="label" id="{id}-label">{label}</span>
	<button
		bind:this={trigger}
		type="button"
		class="control"
		class:open
		class:invalid={!!error}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-labelledby="{id}-label {id}-value"
		onclick={toggle}
	>
		<span id="{id}-value">{value} ({offsetLabel(value)})</span>
		<span class="chev" class:up={open}><ChevronDown size={16} /></span>
	</button>
	<input type="hidden" {name} {value} />
	{#if error}<span class="error t-caption">{error}</span>{/if}

	{#if open}
		<div class="menu" transition:fly={{ y: -4, duration: 140 }}>
			<div class="search">
				<Search size={16} />
				<input
					bind:this={search}
					bind:value={q}
					placeholder="Search time zone"
					aria-label="Search time zone"
					role="combobox"
					aria-expanded="true"
					aria-controls="{id}-list"
					aria-activedescendant={shown[active] ? `${id}-o${active}` : undefined}
					autocomplete="off"
					{onkeydown}
					oninput={() => (active = 0)}
				/>
			</div>
			<div class="list" id="{id}-list" role="listbox" aria-labelledby="{id}-label" bind:this={list}>
				{#each shown as z, i (z)}
					<button
						type="button"
						role="option"
						id="{id}-o{i}"
						data-i={i}
						class="option"
						class:active={i === active}
						aria-selected={z === value}
						tabindex="-1"
						onclick={() => choose(z)}
						onpointermove={() => (active = i)}
					>
						<span class="name">{z}</span>
						<span class="offset">{offsetLabel(z)}</span>
						<span class="tick">{#if z === value}<Check size={16} />{/if}</span>
					</button>
				{:else}
					<p class="none t-small muted">No time zone matches.</p>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.field {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}
	.label {
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
	}
	.control {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		color: var(--text-primary);
		font-size: 13px;
		text-align: left;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}
	.control:hover {
		border-color: var(--border-strong);
	}
	.control.open,
	.control:focus-visible {
		outline: none;
		border-color: var(--accent);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent);
	}
	.control.invalid {
		border-color: var(--danger-solid);
	}
	.chev {
		display: inline-flex;
		margin-left: auto;
		color: var(--text-secondary);
		transition: transform 0.2s ease;
	}
	.chev.up {
		transform: rotate(180deg);
	}
	.error {
		color: var(--danger-text);
	}
	.menu {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 20;
		padding: 6px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
	}
	.search {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 40px;
		padding: 0 10px;
		margin-bottom: 4px;
		border-bottom: 1px solid var(--border-default);
		color: var(--text-primary);
	}
	.search input {
		flex: 1;
		min-width: 0;
		height: 100%;
		border: 0;
		outline: none;
		background: transparent;
		font-size: 13px;
		color: var(--text-primary);
	}
	.search input::placeholder {
		color: var(--text-muted);
	}
	.list {
		max-height: 240px;
		overflow-y: auto;
	}
	.option {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		height: 38px;
		padding: 0 10px;
		border-radius: 6px;
		font-size: 13px;
		text-align: left;
		color: var(--text-primary);
	}
	.option.active {
		background: var(--bg-subtle);
	}
	.name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.offset {
		font-size: 12px;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}
	.tick {
		display: inline-flex;
		width: 16px;
		color: var(--text-primary);
	}
	.none {
		padding: 10px;
	}
</style>
