<script lang="ts">
	interface Props {
		checked?: boolean;
		label?: string;
		/** For screen readers, when no label shows next to it. */
		spoken?: string;
		description?: string;
		name?: string;
		disabled?: boolean;
		onchange?: (checked: boolean) => void;
	}
	let { checked = $bindable(false), label = '', spoken = 'Toggle', description = '', name, disabled = false, onchange }: Props = $props();
	const uid = $props.id();
</script>

{#snippet sw()}
	<button
		id="{uid}-sw"
		type="button"
		role="switch"
		class="switch"
		aria-checked={checked}
		aria-label={label ? undefined : spoken}
		aria-labelledby={label ? `${uid}-label` : undefined}
		aria-describedby={description ? `${uid}-desc` : undefined}
		{disabled}
		onclick={() => {
			checked = !checked;
			onchange?.(checked);
		}}
	>
		<span class="knob"></span>
	</button>
	{#if name}<input type="hidden" {name} value={checked ? 'on' : ''} />{/if}
{/snippet}

{#if label}
	<div class="row">
		<div class="text">
			<label id="{uid}-label" for="{uid}-sw" class="t-small-medium">{label}</label>
			{#if description}<p id="{uid}-desc" class="t-caption muted">{description}</p>{/if}
		</div>
		{@render sw()}
	</div>
{:else}
	{@render sw()}
{/if}

<style>
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 32px;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	label {
		cursor: pointer;
	}
	.switch {
		position: relative;
		flex: none;
		width: 36px;
		height: 20px;
		border-radius: 10px;
		background: var(--border-strong);
		transition: background-color 0.18s ease;
	}
	.switch[aria-checked='true'] {
		background: var(--accent);
	}
	.knob {
		position: absolute;
		top: 2px;
		left: 2px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 2px #0000002e;
		transition: transform 0.2s var(--ease-out);
	}
	.switch[aria-checked='true'] .knob {
		transform: translateX(16px);
	}
	.switch:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
