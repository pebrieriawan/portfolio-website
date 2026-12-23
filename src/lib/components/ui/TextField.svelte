<script lang="ts">
	import type { HTMLInputAttributes, HTMLTextareaAttributes } from 'svelte/elements';
	import Eye from '#lib/components/icons/Eye.svelte';
	import EyeOff from '@lucide/svelte/icons/eye-off';

	interface Props extends Omit<HTMLInputAttributes, 'value'> {
		label: string;
		value?: string;
		helper?: string;
		error?: string | null;
		multiline?: boolean;
		/** Shows "x/max" under the field and marks it red when over. */
		limit?: number;
		/** Shows the count only once the text is too long. */
		quietLimit?: boolean;
		/** Shown when the text is over the limit. */
		overText?: string;
		rows?: number;
		/** What a password field hides, for the label of its eye button. */
		secret?: string;
	}

	let {
		label,
		value = $bindable(''),
		helper = '',
		error = null,
		multiline = false,
		limit,
		quietLimit = false,
		overText = '',
		rows = 4,
		secret = 'password',
		id,
		type,
		...rest
	}: Props = $props();

	// Password fields get a button to show what was typed.
	let reveal = $state(false);
	const isPassword = $derived(type === 'password');

	const uid = $props.id();
	const fieldId = $derived(id ?? `f-${uid}`);
	const over = $derived(limit !== undefined && value.length > limit);
	const counting = $derived(limit !== undefined && (!quietLimit || over));
	const message = $derived(error ?? (over ? overText || `Keep it to ${limit} characters or fewer.` : helper));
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
			oninput={rest.oninput as HTMLTextareaAttributes['oninput']}
		></textarea>
	{:else}
		<div class="control" class:has-toggle={isPassword}>
			<input
				id={fieldId}
				bind:value
				type={isPassword && reveal ? 'text' : type}
				aria-invalid={invalid}
				aria-describedby={message ? `${fieldId}-msg` : undefined}
				{...rest}
			/>
			{#if isPassword}
				<button
					type="button"
					class="reveal"
					aria-label="{reveal ? 'Hide' : 'Show'} {secret}"
					aria-pressed={reveal}
					aria-controls={fieldId}
					disabled={rest.disabled}
					onclick={() => (reveal = !reveal)}
				>
					{#if reveal}<EyeOff size={16} strokeWidth={1.6} />{:else}<Eye size={16} strokeWidth={1.6} />{/if}
				</button>
			{/if}
		</div>
	{/if}
	{#if message || counting}
		<div class="foot">
			<span id="{fieldId}-msg" class="msg">{message}</span>
			{#if counting}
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
		line-height: 21px;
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
		line-height: 21px;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}
	input {
		text-overflow: ellipsis;
	}
	.control {
		position: relative;
	}
	.has-toggle input {
		padding-right: 40px;
	}
	.reveal {
		position: absolute;
		top: 4px;
		right: 4px;
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 6px;
		color: var(--text-muted);
		transition:
			color 0.15s ease,
			background-color 0.15s ease;
	}
	.reveal:hover:not(:disabled) {
		color: var(--text-primary);
		background: var(--bg-subtle);
	}
	.reveal:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}
	/* Hide the browser's own reveal button (Edge), so there is only one. */
	input::-ms-reveal {
		display: none;
	}
	textarea {
		height: 104px;
		padding: 10px 12px;
		resize: none;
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
		box-shadow: inset 0 0 0 0.5px var(--accent);
	}
	input:disabled,
	input:read-only {
		background: var(--bg-subtle);
		color: var(--text-secondary);
	}
	.invalid input,
	.invalid textarea {
		border-color: var(--danger-text);
		box-shadow: inset 0 0 0 0.5px var(--danger-text);
	}
	.foot {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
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
