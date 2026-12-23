<script lang="ts">
	import { untrack } from 'svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import { DAYS, DEFAULT_HOURS, TIMES, type Hours, type HoursBlock } from '#lib/availability.ts';

	interface Props {
		hours: Hours | null;
		/** Resolves to an error message, or null once it's saved. */
		onsave: (block: HoursBlock) => Promise<string | null>;
		onclose: () => void;
	}
	let { hours, onsave, onclose }: Props = $props();

	const first = untrack(() => hours?.blocks[0] ?? DEFAULT_HOURS);
	// One set of hours for every chosen day. Hours that differ per day on Cal.com would be replaced.
	const mixed = untrack(() => (hours?.blocks.length ?? 0) > 1);
	let days = $state(untrack(() => [...new Set((hours?.blocks ?? [DEFAULT_HOURS]).flatMap((b) => b.days))]));
	let from = $state(first.from);
	let to = $state(first.to);
	let tried = $state(false);
	let saving = $state(false);
	let serverError = $state<string | null>(null);

	// Times set on Cal.com that aren't on the half hour stay in the list.
	const times = [...new Set([...TIMES, first.from, first.to])].sort();
	const daysError = $derived(tried && !days.length ? 'Choose at least one day.' : null);
	const toError = $derived(tried && to <= from ? `The end must be after ${from}.` : null);

	function toggle(day: number) {
		days = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
		serverError = null;
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		tried = true;
		if (saving || daysError || toError) return;
		saving = true;
		serverError = null;
		serverError = await onsave({ days: [...days].sort((a, b) => a - b), from, to });
		saving = false;
	}

	/** Stays open while saving, so you see it when something goes wrong. */
	function close() {
		if (!saving) onclose();
	}
</script>

<Modal title="Edit availability" description="Your hours on Cal.com will change too." onclose={close}>
	<form id="availability-form" class="form" onsubmit={submit} novalidate>
		<div class="group" role="group" aria-labelledby="days-label" aria-describedby={daysError ? 'days-error' : undefined}>
			<span class="label" id="days-label">Days</span>
			<div class="days">
				{#each DAYS as day, i (day)}
					<button type="button" class="day" aria-pressed={days.includes(i)} onclick={() => toggle(i)}>{day}</button>
				{/each}
			</div>
			{#if daysError}<p id="days-error" class="error t-caption" role="alert">{daysError}</p>{/if}
		</div>
		<div class="group" role="group" aria-labelledby="hours-label">
			<span class="label" id="hours-label">Hours</span>
			<div class="times">
				<SelectField label="From" bind:value={from} options={times} errorId="hours-error" onchange={() => (serverError = null)} />
				<span class="t-small muted" aria-hidden="true">to</span>
				<SelectField label="To" bind:value={to} options={times} error={toError} errorId="hours-error" onchange={() => (serverError = null)} />
			</div>
			{#if toError}<p id="hours-error" class="error t-caption" role="alert">{toError}</p>{/if}
			{#if mixed}
				<p class="note t-caption muted">Your days have different hours. Saving sets the same hours for all of them.</p>
			{/if}
		</div>
		{#if serverError}<p class="error t-caption" role="alert">{serverError}</p>{/if}
	</form>

	{#snippet footer()}
		<Button onclick={onclose} disabled={saving}>Cancel</Button>
		<Button type="submit" form="availability-form" variant="primary" loading={saving}>
			{#if !saving}<Save size={16} />{/if}
			{saving ? 'Saving...' : 'Save hours'}
		</Button>
	{/snippet}
</Modal>

<style>
	.form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.label {
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
	}
	.days {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		height: 40px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
	}
	/* One joined row, as tall as the time fields under it. */
	.day {
		padding: 0;
		background: var(--bg-surface);
		font-size: 13px;
		font-weight: 500;
		color: var(--text-muted);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.day + .day {
		border-left: 1px solid var(--border-default);
	}
	.day:first-child {
		border-radius: 7px 0 0 7px;
	}
	.day:last-child {
		border-radius: 0 7px 7px 0;
	}
	.day:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.day[aria-pressed='true'] {
		background: var(--accent-subtle);
		color: var(--text-primary);
	}
	.day:focus-visible {
		outline-offset: -2px;
	}
	.times {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		gap: 12px;
		align-items: center;
	}
	.note,
	.error {
		margin: 0;
	}
	.error {
		color: var(--danger-text);
	}
</style>
