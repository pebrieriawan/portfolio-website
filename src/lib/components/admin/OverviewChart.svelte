<script lang="ts" module>
	export interface ChartPoint {
		/** First and last day the point covers (the same day, or a week). */
		start: string;
		end: string;
		value: number;
		/** For Social apps: where that day's visits came from, most first. */
		breakdown?: { name: string; icon: string; iconSvg: string | null; count: number }[];
	}
</script>

<script lang="ts">
	import { fade } from 'svelte/transition';
	import Icon from '#lib/components/Icon.svelte';

	interface Props {
		points: ChartPoint[];
		/** "visitor" / "visitors", shown in the hover box. */
		unit: [string, string];
		/** Shown over the chart when the period has nothing. */
		empty: string | null;
		/** No visit ever: no line, only the dot at today. */
		never: boolean;
	}
	let { points, unit, empty, never }: Props = $props();

	let width = $state(0);
	let plot = $state<HTMLElement>();
	let hover = $state<number | null>(null);
	// A new range or tab clears the hover box.
	$effect(() => {
		void points;
		hover = null;
	});

	const H = 202;
	const n = $derived(points.length);

	// Scale: two equal steps above zero, the smallest round step that fits the peak.
	const step = $derived.by(() => {
		const max = Math.max(0, ...points.map((p) => p.value));
		if (max === 0) return 2;
		for (let p = 1; ; p *= 10) {
			for (const m of [1, 2, 2.5, 5]) {
				const s = m * p;
				if (Number.isInteger(s) && s * 2 >= max) return s;
			}
		}
	});
	const top = $derived(step * 2);
	const x = (i: number) => (n > 1 ? (i / (n - 1)) * width : 0);
	const y = (v: number) => H - (v / top) * H;

	/** Smooth segments that never overshoot the data (monotone cubic), one per gap between points. */
	const segments = $derived.by(() => {
		const ys = points.map((p) => y(p.value));
		const xs = points.map((_, i) => x(i));
		if (n < 2) return [];
		const d = xs.slice(1).map((xi, i) => (ys[i + 1] - ys[i]) / (xi - xs[i] || 1));
		const m = ys.map((_, i) => {
			if (i === 0) return d[0];
			if (i === n - 1) return d[n - 2];
			if (d[i - 1] * d[i] <= 0) return 0;
			return 2 / (1 / d[i - 1] + 1 / d[i]);
		});
		return xs.slice(0, -1).map((x0, i) => {
			const h = (xs[i + 1] - x0) / 3;
			return `C${x0 + h} ${ys[i] + m[i] * h} ${xs[i + 1] - h} ${ys[i + 1] - m[i + 1] * h} ${xs[i + 1]} ${ys[i + 1]}`;
		});
	});
	const start = $derived(n ? `M0 ${y(points[0].value)}` : '');
	// Today isn't over yet, so its part of the line is dashed.
	const solid = $derived(`${start} ${segments.slice(0, -1).join(' ')}`);
	const dashed = $derived(n > 1 ? `M${x(n - 2)} ${y(points[n - 2].value)} ${segments[n - 2]}` : '');
	const area = $derived(`${start} ${segments.join(' ')} L${width} ${H} L0 ${H} Z`);

	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
	const parse = (day: string) => new Date(`${day}T00:00:00Z`);
	const short = (day: string) => {
		const d = parse(day);
		return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
	};
	const long = (p: ChartPoint) => {
		const d = parse(p.start);
		const date = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
		return p.start === p.end ? `${DAYS[d.getUTCDay()]}, ${date}` : `Week of ${date}`;
	};

	// Desktop shows every day for 7 days, six dates otherwise; phones show three.
	const labels = $derived.by(() => {
		if (!n) return [];
		const count = n <= 7 ? n : 6;
		const idx = Array.from({ length: count }, (_, k) => Math.round((k * (n - 1)) / (count - 1)));
		const keep = new Set([0, Math.floor((count - 1) / 2), count - 1]);
		return idx.map((i, k) => ({ text: short(points[i].start), phone: keep.has(k) }));
	});

	const fmt = (v: number) => v.toLocaleString('en-US');

	function onMove(e: PointerEvent) {
		if (never || n < 2) return;
		const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const i = Math.round(((e.clientX - box.left) / box.width) * (n - 1));
		hover = Math.max(0, Math.min(n - 1, i));
	}

	// The hover box sits beside the point, on the side with more room.
	const tip = $derived(hover === null || hover >= n ? null : { p: points[hover], left: x(hover) > width / 2 });
	// Up to 4 rows: with more sources, the 3 biggest and then "N others".
	const rows = $derived.by(() => {
		const list = tip?.p.breakdown ?? [];
		if (list.length <= 4) return list.map((r) => ({ ...r, others: false }));
		const rest = list.slice(3);
		return [
			...list.slice(0, 3).map((r) => ({ ...r, others: false })),
			{ name: `${rest.length} others`, icon: '', iconSvg: null, count: rest.reduce((s, r) => s + r.count, 0), others: true }
		];
	});
</script>

<!-- After a tap the box stays, until you tap somewhere else. -->
<svelte:window onpointerdown={(e) => !plot?.contains(e.target as Node) && (hover = null)} />

<div class="chart">
	<div class="plot-row">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="plot"
			bind:this={plot}
			bind:clientWidth={width}
			onpointerdown={onMove}
			onpointermove={onMove}
			onpointerleave={(e) => e.pointerType !== 'touch' && (hover = null)}
			role="img"
			aria-label="Trend over the chosen period"
		>
			<svg class="grid" width={width} height={H} aria-hidden="true">
				{#each points as _, i (i)}
					<line x1={x(i)} x2={x(i)} y1="0" y2={H} />
				{/each}
				<line class="base" x1="0" x2={width} y1={H - 0.5} y2={H - 0.5} />
			</svg>
			{#if width && n > 1}
				<svg class="lines" width={width} height={H} aria-hidden="true">
					<defs>
						<linearGradient id="overview-fade" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" style="stop-color: var(--accent); stop-opacity: 0.22" />
							<stop offset="1" style="stop-color: var(--accent); stop-opacity: 0.02" />
						</linearGradient>
					</defs>
					{#if !never}
						<path d={area} fill="url(#overview-fade)" />
						<path d={solid} class="line" />
						<path d={dashed} class="line dash" />
					{/if}
					{#if tip}
						<line class="cursor" x1={x(hover!)} x2={x(hover!)} y1="0" y2={H} />
					{/if}
				</svg>
				<span class="today" style:top="{y(points[n - 1].value)}px"></span>
				{#if tip && hover !== n - 1}
					<span class="dot" style:left="{x(hover!)}px" style:top="{y(tip.p.value)}px"></span>
				{/if}
			{/if}
			{#if empty}
				<p class="empty t-small" transition:fade={{ duration: 120 }}>{empty}</p>
			{/if}
			{#if tip}
				<div class="tip" class:left={tip.left} style:left="{x(hover!)}px">
					<span class="tip-date">{long(tip.p)}</span>
					<span class="tip-value"><i></i><b>{fmt(tip.p.value)}</b> {tip.p.value === 1 ? unit[0] : unit[1]}</span>
					{#if rows.length}
						<ul>
							{#each rows as r (r.name)}
								<li>
									{#if r.others}<span class="more">···</span>{:else}<Icon icon={r.icon} svg={r.iconSvg} size={16} />{/if}
									<span class="name">{r.name}</span>
									<span class="count">{fmt(r.count)}</span>
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			{/if}
		</div>
		<div class="axis" aria-hidden="true">
			{#if !never}
				<span style:top="0">{fmt(top)}</span>
				<span style:top="50%">{fmt(step)}</span>
			{/if}
			<span style:top="100%">0</span>
		</div>
	</div>
	<div class="dates" aria-hidden="true">
		{#each labels as l, k (k)}
			<span class:phone={l.phone}>{l.text}</span>
		{/each}
	</div>
</div>

<style>
	.chart {
		padding: 30px 20px 18px;
	}
	.plot-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 30px;
	}
	.plot {
		position: relative;
		height: 202px;
		touch-action: pan-y;
	}
	svg {
		position: absolute;
		inset: 0;
		overflow: visible;
	}
	.grid line {
		stroke: var(--border-default);
		stroke-width: 1;
	}
	.grid .base {
		stroke: var(--border-strong);
	}
	.line {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.dash {
		stroke-dasharray: 4 5;
	}
	.cursor {
		stroke: var(--text-muted);
		stroke-width: 1.5;
	}
	.today,
	.dot {
		position: absolute;
		width: 12px;
		height: 12px;
		margin: -6px 0 0 -6px;
		border-radius: 999px;
		border: 2.5px solid var(--accent);
		background: var(--bg-surface);
		pointer-events: none;
	}
	.today {
		right: -6px;
		margin-left: 0;
	}
	.dot {
		background: var(--accent);
		border-color: var(--bg-surface);
		width: 10px;
		height: 10px;
		margin: -5px 0 0 -5px;
	}
	.empty {
		position: absolute;
		right: 28px;
		bottom: 12px;
		margin: 0;
		color: var(--text-secondary);
		pointer-events: none;
	}
	.tip {
		position: absolute;
		top: 0;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 170px;
		margin-left: 12px;
		padding: 10px 16px 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		box-shadow: var(--shadow-pop);
		font-size: 12px;
		line-height: 1.6;
		pointer-events: none;
		white-space: nowrap;
	}
	.tip.left {
		transform: translateX(calc(-100% - 24px));
	}
	.tip-date {
		color: var(--text-muted);
	}
	.tip-value {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--text-secondary);
	}
	.tip-value i {
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: var(--accent);
	}
	.tip-value b {
		font-weight: 500;
		color: var(--text-primary);
	}
	.tip ul {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 6px 0 0;
		padding: 10px 0 0;
		border-top: 1px solid var(--border-default);
		list-style: none;
	}
	.tip li {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--text-secondary);
	}
	.tip .name {
		flex: 1;
	}
	.tip .count {
		margin-left: 16px;
		color: var(--text-primary);
	}
	.more {
		width: 16px;
		text-align: center;
		letter-spacing: -1px;
	}
	.axis {
		position: relative;
		font-size: 12px;
		color: var(--text-muted);
	}
	.axis span {
		position: absolute;
		right: 0;
		transform: translateY(-50%);
	}
	.dates {
		display: flex;
		justify-content: space-between;
		margin: 14px 30px 0 0;
		font-size: 12px;
		color: var(--text-muted);
	}
	@media (max-width: 760px) {
		.dates span:not(.phone) {
			display: none;
		}
		.empty {
			left: 0;
			right: 12px;
			text-align: right;
		}
	}
</style>
