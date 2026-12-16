<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'value'> {
		label: string;
		value?: string;
		helper?: string;
		error?: string | null;
		multiline?: boolean;
		/** Shows "x/max" under the field and marks it red when over. */
		limit?: number;
		rows?: number;
	}

	let {
		label,
		value = $bindable(''),
		helper = '',
		error = null,
		multiline = false,
		limit,
		rows = 4,
		id,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const fieldId = $derived(id ?? `f-${uid}`);
	const over = $derived(limit !== undefined && value.length > limit);
	const message = $derived(error ?? (over ? `Keep it to ${limit} characters or fewer.` : helper));
	const invalid = $derived(!!error || over);
</script>

<div class="field" class:invalid>
	<label class="label" for={fieldId}>{label}</label>
	{#if multiline}
		<textarea
			id={fieldId}
			bind:value
			{rows}
			aria-invalid={invalid}
			aria-describedby={message ? `${fieldId}-msg` : undefined}
			name={rest.name}
			placeholder={rest.placeholder}
			required={rest.required}
			disabled={rest.disabled}
		></textarea>
	{:else}
		<input
			id={fieldId}
			bind:value
			aria-invalid={invalid}
			aria-describedby={message ? `${fieldId}-msg` : undefined}
			{...rest}
		/>
	{/if}
	{#if message || limit !== undefined}
		<div class="foot">
			<span id="{fieldId}-msg" class="msg">{message}</span>
			{#if limit !== undefined}
				<span class="count" class:over>{value.length}/{limit}</span>
			{/if}
		</div>
	{/if}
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
		color: var(--text-primary);
	}
	input,
	textarea {
		width: 100%;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		color: var(--text-primary);
		font-size: 13px;
		line-height: 1.6;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}
	textarea {
		height: 104px;
		padding: 10px 12px;
		resize: vertical;
		min-height: 72px;
	}
	input::placeholder,
	textarea::placeholder {
		color: var(--text-muted);
	}
	input:hover,
	textarea:hover {
		border-color: var(--border-strong);
	}
	input:focus,
	textarea:focus {
		outline: none;
		border-color: var(--accent);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent);
	}
	input:disabled,
	input:read-only {
		background: var(--bg-subtle);
		color: var(--text-secondary);
	}
	.invalid input,
	.invalid textarea {
		border-color: var(--danger-solid);
	}
	.invalid input:focus,
	.invalid textarea:focus {
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--danger-solid) 16%, transparent);
	}
	.foot {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--text-muted);
	}
	.invalid .msg,
	.count.over {
		color: var(--danger-text);
	}
	.count {
		flex: none;
		font-variant-numeric: tabular-nums;
	}
</style>
