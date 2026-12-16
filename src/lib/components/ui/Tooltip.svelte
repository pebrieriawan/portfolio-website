<script lang="ts">
	import type { Snippet } from 'svelte';
	let { text, children, placement = 'bottom' }: { text: string; children: Snippet; placement?: 'bottom' | 'top' } = $props();
</script>

<span class="tip-wrap">
	{@render children()}
	<span class="tip {placement}" role="tooltip">{text}</span>
</span>

<style>
	.tip-wrap {
		position: relative;
		display: inline-flex;
	}
	.tip {
		position: absolute;
		left: 50%;
		z-index: 50;
		padding: 4px 8px;
		border-radius: 6px;
		background: var(--bg-inverse);
		color: var(--text-inverse);
		font-size: 12px;
		font-weight: 500;
		line-height: 1.5;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		transform: translate(-50%, -2px);
		transition:
			opacity 0.12s ease,
			transform 0.12s ease;
	}
	.bottom {
		top: calc(100% + 6px);
	}
	.top {
		bottom: calc(100% + 6px);
	}
	.tip-wrap:hover .tip,
	.tip-wrap:focus-within .tip {
		opacity: 1;
		transform: translate(-50%, 0);
		transition-delay: 0.25s;
	}
</style>
