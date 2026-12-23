<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import Spinner from './Spinner.svelte';

	type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
	type Common = {
		variant?: Variant;
		size?: 'md' | 'sm';
		loading?: boolean;
		block?: boolean;
		iconOnly?: boolean;
		children?: Snippet;
	};
	type Props = Common &
		((HTMLButtonAttributes & { href?: undefined }) | (HTMLAnchorAttributes & { href: string }));

	let {
		variant = 'secondary',
		size = 'md',
		loading = false,
		block = false,
		iconOnly = false,
		children,
		class: cls = '',
		...rest
	}: Props = $props();
</script>

{#if rest.href !== undefined}
	<a
		class="btn {variant} {size} {cls}"
		class:block
		class:icon-only={iconOnly}
		{...rest as HTMLAnchorAttributes}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		type="button"
		class="btn {variant} {size} {cls}"
		class:block
		class:loading
		class:icon-only={iconOnly}
		{...rest as HTMLButtonAttributes}
		disabled={(rest as HTMLButtonAttributes).disabled || loading}
	>
		{#if loading}<Spinner />{/if}
		{@render children?.()}
	</button>
{/if}

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		height: 36px;
		padding: 0 14px;
		border-radius: 8px;
		border: 1px solid transparent;
		font-size: 14px;
		font-weight: 500;
		line-height: 1.43;
		white-space: nowrap;
		transition:
			background-color 0.15s ease,
			border-color 0.15s ease,
			opacity 0.15s ease,
			transform 0.1s ease;
		-webkit-tap-highlight-color: transparent;
	}
	.btn:active:not(:disabled) {
		transform: translateY(1px);
	}
	.btn :global(svg) {
		flex: none;
	}
	.sm {
		height: 32px;
	}
	.block {
		display: flex;
		width: 100%;
	}
	.icon-only {
		width: 36px;
		padding: 0;
	}
	.sm.icon-only {
		width: 32px;
	}
	/* Filled buttons have no border, so they come out 2px narrower than outlined ones. */
	.primary,
	.danger,
	.ghost {
		border-width: 0;
	}
	.primary {
		background: var(--accent);
		color: var(--accent-on);
	}
	.primary:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 88%, #000);
	}
	.secondary {
		background: var(--bg-subtle);
		border-color: var(--border-default);
		color: var(--text-primary);
	}
	.secondary:hover:not(:disabled) {
		border-color: var(--border-strong);
	}
	.danger {
		background: var(--danger-solid);
		color: #fff;
	}
	.danger:hover:not(:disabled) {
		background: color-mix(in srgb, var(--danger-solid) 88%, #000);
	}
	.ghost {
		color: var(--text-primary);
	}
	.ghost:hover:not(:disabled) {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.btn:disabled {
		cursor: not-allowed;
		opacity: 0.4;
	}
	.btn.loading:disabled {
		opacity: 0.75;
		cursor: progress;
	}
</style>
