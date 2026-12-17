<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		days: { day: string; value: number }[];
		/** Words for one and for many, like ['visitor', 'visitors']. */
		unit: [string, string];
	}
	let { days, unit }: Props = $props();

	// Bars grow in once, then follow the data when the metric changes.
	let shown = $state(false);
	onMount(() => {
		requestAnimationFrame(() => (shown = true));
	});

	const step = $derived.by(() => {
		const max = Math.max(0, ...days.map((d) => d.value));
		if (max === 0) return 1;
		const raw = max / 3;
		const p = 10 ** Math.floor(Math.log10(raw));
		const n = raw / p;
		return Math.max(1, (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p);
	});
	const top = $derived(step * 3);
	const ticks = $derived([3, 2, 1, 0].map((i) => i * step));

	const date = (day: string, opts: Intl.DateTimeFormatOptions) =>
		new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...opts });
	const labels = $derived(
		[0, 10, 20, days.length - 1]
			.filter((i, n, all) => i < days.length && all.indexOf(i) === n)
			.map((i) => ({ i, text: date(days[i].day, { day: 'numeric', month: 'short' }) }))
	);
	const total = $derived(days.reduce((sum, d) => sum + d.value, 0));

	let active = $state<number | null>(null);
	const count = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? unit[0] : unit[1]}`;
</script>

<div class="chart" role="img" aria-label="{count(total)} in the last {days.length} days">
	<div class="plot">
		<div class="y" aria-hidden="true">
			{#each ticks as t (t)}<span>{t}</span>{/each}
		</div>
		<div class="area" onmouseleave={() => (active = null)} role="presentation">
			{#each ticks as t (t)}
				<span class="grid" class:base={t === 0} style:bottom="{(t / top) * 100}%"></span>
			{/each}
			<div class="bars">
				{#each days as d, i (d.day)}
					<div class="slot" onmouseenter={() => (active = i)} role="presentation">
						<span class="bar" style:height={shown ? `${(d.value / top) * 100}%` : '0%'}></span>
						{#if active === i}
							<span
								class="tip"
								class:left={i > days.length - 4}
								class:right={i < 3}
								style:bottom="calc({(d.value / top) * 100}% + 8px)"
							>
								<span class="tip-date">{date(d.day, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
								<span class="tip-value">{count(d.value)}</span>
							</span>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>
	<div class="x" aria-hidden="true">
		{#each labels as l, n (l.i)}
			<span
				class:first={n === 0}
				class:last={n === labels.length - 1 && n > 0}
				style:left="{((l.i + 0.5) / days.length) * 100}%">{l.text}</span
			>
		{/each}
	</div>
</div>

<style>
	.chart {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-variant-numeric: tabular-nums;
	}
	.plot {
		display: flex;
		gap: 8px;
		height: 164px;
	}
	.y {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		width: 28px;
		margin: -8px 0;
		font-size: 12px;
		line-height: 16px;
		color: var(--text-muted);
		text-align: right;
	}
	.area {
		position: relative;
		flex: 1;
		min-width: 0;
	}
	.grid {
		position: absolute;
		left: 0;
		right: 0;
		height: 1px;
		background: var(--border-default);
	}
	.grid.base {
		background: var(--border-strong);
	}
	.bars {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: flex-end;
	}
	.slot {
		position: relative;
		flex: 1;
		height: 100%;
		display: flex;
		align-items: flex-end;
		justify-content: center;
	}
	.bar {
		width: min(12px, 60%);
		border-radius: 3px 3px 0 0;
		background: var(--accent);
		transition:
			height 0.5s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.15s ease;
	}
	.area:hover .bar {
		opacity: 0.55;
	}
	.area:hover .slot:hover .bar {
		opacity: 1;
	}
	.tip {
		position: absolute;
		left: 50%;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 8px 10px;
		border-radius: 8px;
		background: var(--bg-inverse);
		color: var(--text-inverse);
		white-space: nowrap;
		transform: translateX(-50%);
		pointer-events: none;
		box-shadow: var(--shadow-pop);
	}
	.tip.left {
		left: auto;
		right: 0;
		transform: none;
	}
	.tip.right {
		left: 0;
		transform: none;
	}
	.tip-date {
		font-size: 12px;
		opacity: 0.7;
	}
	.tip-value {
		font-size: 13px;
		font-weight: 500;
	}
	.x {
		position: relative;
		height: 16px;
		margin-left: 36px;
		font-size: 12px;
		line-height: 16px;
		color: var(--text-muted);
	}
	.x span {
		position: absolute;
		top: 0;
		transform: translateX(-50%);
		white-space: nowrap;
	}
	/* The end labels stay inside the chart instead of hanging past its edges. */
	.x span.first {
		left: 0 !important;
		transform: none;
	}
	.x span.last {
		left: auto !important;
		right: 0;
		transform: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
