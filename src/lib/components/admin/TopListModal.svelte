<script lang="ts">
	import Modal from '#lib/components/ui/Modal.svelte';
	import Icon from '#lib/components/Icon.svelte';

	interface Row {
		key: string;
		name: string;
		icon: string;
		iconSvg: string | null;
		count: number;
		pct: string;
	}
	interface Props {
		title: string;
		/** "Last 30 days" */
		period: string;
		rows: Row[];
		unit: [string, string];
		/** Shown when the list is empty. */
		emptyTitle: string;
		emptyText: string;
		onclose: () => void;
	}
	let { title, period, rows, unit, emptyTitle, emptyText, onclose }: Props = $props();

	const total = $derived(rows.reduce((s, r) => s + r.count, 0));
	const fmt = (n: number) => n.toLocaleString('en-US');
	const word = (n: number) => (n === 1 ? unit[0] : unit[1]);
</script>

<Modal {title} width={560} bar {onclose}>
	<div class="meta">
		<span>{period}</span>
		<span>{fmt(total)} {word(total)}</span>
	</div>
	{#if rows.length}
		<ul class="list">
			{#each rows as r (r.key)}
				<li>
					<Icon icon={r.icon} svg={r.iconSvg} size={18} />
					<span class="name">{r.name}</span>
					<span class="count"><b class:zero={!r.count}>{fmt(r.count)}</b> {word(r.count)}</span>
					<span class="pct">{r.pct}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<div class="empty">
			<p class="t-small-medium">{emptyTitle}</p>
			<p class="t-small muted">{emptyText}</p>
		</div>
	{/if}
</Modal>

<style>
	.meta {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 10px;
		font-size: 12px;
		line-height: 19px;
		color: var(--text-muted);
	}
	.list {
		max-height: min(512px, 62vh);
		overflow-y: auto;
		margin: 0;
		padding: 0;
		list-style: none;
		border: 1px solid var(--border-default);
		border-radius: 10px;
	}
	li {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 48px;
		padding: 8px 16px;
		font-size: 13px;
		--app-icon: var(--text-secondary);
	}
	li + li {
		border-top: 1px solid var(--border-default);
	}
	.name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.count {
		font-size: 12px;
		color: var(--text-muted);
		white-space: nowrap;
	}
	.count b {
		font-size: 13px;
		font-weight: 500;
		color: var(--text-primary);
	}
	.count b.zero {
		color: var(--text-muted);
	}
	.pct {
		width: 32px;
		text-align: right;
		font-size: 12px;
		color: var(--text-muted);
	}
	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		padding: 40px 16px;
		border: 1px solid var(--border-default);
		border-radius: 10px;
		text-align: center;
	}
	.empty p {
		margin: 0;
	}
</style>
