<script lang="ts">
	import type { Snippet } from 'svelte';
	let { tone = 'neutral', children }: { tone?: 'info' | 'neutral' | 'accent' | 'danger'; children: Snippet } = $props();
</script>

<span class="badge {tone}">{@render children()}</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		height: 22px;
		padding: 0 8px;
		border-radius: 11px;
		font-size: 12px;
		font-weight: 500;
		line-height: 1.5;
		white-space: nowrap;
	}
	.info {
		background: var(--info-bg);
		color: var(--info-text);
	}
	.neutral {
		background: var(--neutral-bg);
		color: var(--neutral-text);
	}
	.accent {
		background: var(--accent-subtle);
		color: var(--accent-strong);
	}
	.danger {
		background: var(--danger-bg);
		color: var(--danger-text);
	}
</style>
