<script lang="ts">
	import { tick } from 'svelte';
	import { fly } from 'svelte/transition';
	import ChevronDown from '#lib/components/icons/ChevronDown.svelte';
	import Check from '#lib/components/icons/Check.svelte';

	interface Props {
		label: string;
		value: string;
		options: string[];
		error?: string | null;
		/**
		 * Shows only the box, for two in one row. The label is still read out, and the message
		 * sits in the element with this id.
		 */
		errorId?: string;
		onchange?: (value: string) => void;
	}
	let { label, value = $bindable(), options, error = null, errorId, onchange }: Props = $props();

	const uid = $props.id();
	let open = $state(false);
	let active = $state(0);
	let field = $state<HTMLElement>();
	let list = $state<HTMLElement>();

	async function openList() {
		open = true;
		active = Math.max(0, options.indexOf(value));
		await tick();
		// Start with the chosen one in the middle of the list.
		const el = list?.children[active] as HTMLElement | undefined;
		if (list && el) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2;
	}

	function choose(option: string) {
		value = option;
		open = false;
		onchange?.(option);
	}

	function move(to: number) {
		active = Math.min(options.length - 1, Math.max(0, to));
		list?.children[active]?.scrollIntoView({ block: 'nearest' });
	}

	function onkeydown(e: KeyboardEvent) {
		if (!open) {
			if (e.key === 'ArrowDown' || e.key === 'ArrowUp') (e.preventDefault(), openList());
			return;
		}
		if (e.key === 'ArrowDown') (e.preventDefault(), move(active + 1));
		else if (e.key === 'ArrowUp') (e.preventDefault(), move(active - 1));
		else if (e.key === 'Home') (e.preventDefault(), move(0));
		else if (e.key === 'End') (e.preventDefault(), move(options.length - 1));
		else if (e.key === 'Enter' || e.key === ' ') (e.preventDefault(), choose(options[active]));
		// Escape closes the list only, not the window around it.
		else if (e.key === 'Escape') (e.preventDefault(), e.stopPropagation(), (open = false));
		else if (e.key === 'Tab') open = false;
	}

	$effect(() => {
		if (!open) return;
		const away = (e: PointerEvent) => {
			if (field && !field.contains(e.target as Node)) open = false;
		};
		document.addEventListener('pointerdown', away);
		return () => document.removeEventListener('pointerdown', away);
	});
</script>

<div class="field" class:invalid={!!error}>
	<span class={errorId ? 'sr-only' : 'label'} id="{uid}-label">{label}</span>
	<div class="wrap" bind:this={field}>
		<button
			type="button"
			class="select"
			class:open
			role="combobox"
			aria-labelledby="{uid}-label {uid}-value"
			aria-haspopup="listbox"
			aria-expanded={open}
			aria-controls="{uid}-list"
			aria-activedescendant={open ? `${uid}-${active}` : undefined}
			aria-invalid={!!error}
			aria-describedby={error ? (errorId ?? `${uid}-error`) : undefined}
			onclick={() => (open ? (open = false) : openList())}
			{onkeydown}
		>
			<span id="{uid}-value">{value}</span>
			<ChevronDown size={16} class="chev" />
		</button>
		{#if open}
			<div class="dropdown" transition:fly={{ y: -4, duration: 140 }}>
				<div class="options" bind:this={list} id="{uid}-list" role="listbox" aria-labelledby="{uid}-label">
					{#each options as option, i (option)}
						<button
							type="button"
							role="option"
							id="{uid}-{i}"
							tabindex="-1"
							class:active={i === active}
							aria-selected={option === value}
							onclick={() => choose(option)}
							onpointermove={() => (active = i)}
						>
							{option}
							{#if option === value}<Check size={16} class="tick" />{/if}
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</div>
	{#if error && !errorId}<p id="{uid}-error" class="error t-caption" role="alert">{error}</p>{/if}
</div>

<style>
	.field {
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
	.wrap {
		position: relative;
	}
	.select {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		width: 100%;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		font-variant-numeric: tabular-nums;
		text-align: left;
		transition: border-color 0.15s ease;
	}
	.select:hover {
		border-color: var(--border-strong);
	}
	.select:focus-visible,
	.select.open {
		outline: none;
		border-color: var(--accent);
		box-shadow: inset 0 0 0 0.5px var(--accent);
	}
	.invalid .select {
		border-color: var(--danger-text);
		box-shadow: inset 0 0 0 0.5px var(--danger-text);
	}
	.select :global(.chev) {
		flex: none;
		color: var(--text-muted);
		transition: transform 0.15s ease;
	}
	.select.open :global(.chev) {
		transform: rotate(180deg);
	}
	.dropdown {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 10;
		padding: 4px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
	}
	.options {
		position: relative;
		max-height: 188px;
		overflow-y: auto;
	}
	.options button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		height: 36px;
		margin-bottom: 2px;
		padding: 0 10px;
		border-radius: 6px;
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}
	.options button.active {
		background: var(--bg-subtle);
	}
	.options :global(.tick) {
		color: var(--text-primary);
	}
	.error {
		margin: 0;
		color: var(--danger-text);
	}
</style>
