<script lang="ts">
	import { untrack } from 'svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import { DAYS, DEFAULT_HOURS, TIMES, utcOffset, zoneName, type Hours, type HoursBlock } from '#lib/availability.ts';

	interface Props {
		hours: Hours | null;
		timeZone: string;
		/** Resolves to an error message, or null once it's saved. */
		onsave: (block: HoursBlock) => Promise<string | null>;
		onclose: () => void;
	}
	let { hours, timeZone, onsave, onclose }: Props = $props();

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
	const zone = $derived.by(() => {
		const name = zoneName(timeZone);
		const offset = utcOffset(timeZone);
		return name === offset ? offset : `${name} (${offset})`;
	});
	const daysError = $derived(tried && !days.length ? 'Choose at least one day.' : null);
	const toError = $derived(tried && to <= from ? `Must be after ${from}.` : null);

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
</script>

<Modal title="Edit availability" description="Your hours on Cal.com will change too." {onclose}>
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
		<div class="group">
			<div class="times">
				<SelectField label="From" bind:value={from} options={times} onchange={() => (serverError = null)} />
				<SelectField label="To" bind:value={to} options={times} error={toError} onchange={() => (serverError = null)} />
			</div>
			<p class="note t-caption muted">Time zone: {zone}</p>
			{#if mixed}
				<p class="note t-caption muted">Your days have different hours on Cal.com. Saving sets the same hours for all of them.</p>
			{/if}
		</div>
		{#if serverError}<p class="error t-caption" role="alert">{serverError}</p>{/if}
	</form>

	{#snippet footer()}
		<Button onclick={onclose}>Cancel</Button>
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
		gap: 6px;
	}
	/* Same look as the Default mode chips in Settings. */
	.day {
		height: 32px;
		padding: 0;
		border-radius: 999px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		font-weight: 500;
		color: var(--text-secondary);
		transition:
			border-color 0.15s ease,
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.day:hover {
		border-color: var(--border-strong);
		color: var(--text-primary);
	}
	.day[aria-pressed='true'] {
		border-color: var(--bg-inverse);
		background: var(--bg-inverse);
		color: var(--text-inverse);
	}
	.times {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		align-items: start;
	}
	.note,
	.error {
		margin: 0;
	}
	.error {
		color: var(--danger-text);
	}
	@media (max-width: 480px) {
		.days {
			gap: 4px;
		}
	}
</style>
