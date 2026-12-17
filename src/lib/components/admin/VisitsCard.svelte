<script lang="ts">
	import { fade } from 'svelte/transition';
	import Card from '#lib/components/ui/Card.svelte';
	import ChartLine from '#lib/components/icons/ChartLine.svelte';

	interface Day {
		day: string;
		visitors: number;
		cvDownloads: number;
	}
	interface Props {
		/** One entry per day, oldest first, up to 364 days. */
		days: Day[];
	}
	let { days }: Props = $props();

	type Key = 'visitors' | 'cvDownloads';
	type Range = '7d' | '30d' | '1y';
	interface Point {
		start: string;
		end: string;
		visitors: number;
		cvDownloads: number;
	}

	const series: { key: Key; label: string; unit: [string, string] }[] = [
		{ key: 'visitors', label: 'Visitors', unit: ['visitor', 'visitors'] },
		{ key: 'cvDownloads', label: 'CV downloads', unit: ['CV download', 'CV downloads'] }
	];
	const ranges: { id: Range; label: string; subtitle: string }[] = [
		{ id: '7d', label: '7D', subtitle: 'Daily activity, last 7 days.' },
		{ id: '30d', label: '30D', subtitle: 'Daily activity, last 30 days.' },
		{ id: '1y', label: '1Y', subtitle: 'Weekly activity, last 12 months.' }
	];

	let range = $state<Range>('30d');
	/** A clicked legend shows that series alone, with its own scale. */
	let focus = $state<Key | null>(null);
	let hover = $state<number | null>(null);
	let width = $state(0);

	const id = $props.id();

	// 7D and 30D show one point per day, 1Y one point per week (52 weeks).
	const points = $derived.by<Point[]>(() => {
		if (range !== '1y') {
			return days
				.slice(range === '7d' ? -7 : -30)
				.map((d) => ({ start: d.day, end: d.day, visitors: d.visitors, cvDownloads: d.cvDownloads }));
		}
		const list: Point[] = [];
		for (let i = days.length % 7; i < days.length; i += 7) {
			const week = days.slice(i, i + 7);
			list.push({
				start: week[0].day,
				end: week[week.length - 1].day,
				visitors: week.reduce((s, d) => s + d.visitors, 0),
				cvDownloads: week.reduce((s, d) => s + d.cvDownloads, 0)
			});
		}
		return list;
	});

	const shown = $derived(series.filter((s) => !focus || s.key === focus));
	const empty = $derived(points.every((p) => p.visitors === 0 && p.cvDownloads === 0));

	// Scale: three steps above zero, the smallest even step that leaves room over the peak.
	const step = $derived.by(() => {
		const max = Math.max(0, ...shown.flatMap((s) => points.map((p) => p[s.key])));
		for (let p = 1; ; p *= 10) {
			for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 7.5]) {
				const s = m * p;
				if (Number.isInteger(s) && s * 3 > max) return s;
			}
		}
	});
	const top = $derived(step * 3);
	const ticks = $derived([3, 2, 1, 0].map((i) => i * step));

	const H = 200;
	const TOP = 20;
	const y = (v: number) => H - (v / top) * (H - TOP);
	const x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * width : 0);

	/** Smooth line that never overshoots the data (monotone cubic). */
	function curve(values: number[]): string {
		const n = values.length;
		const xs = values.map((_, i) => x(i));
		const ys = values.map(y);
		if (n < 2) return `M0 ${ys[0] ?? H}`;
		const d = xs.slice(1).map((xi, i) => (ys[i + 1] - ys[i]) / (xi - xs[i]));
		const m = values.map((_, i) => {
			if (i === 0) return d[0];
			if (i === n - 1) return d[n - 2];
			if (d[i - 1] * d[i] <= 0) return 0;
			// Points are evenly spaced, so the tangent is the harmonic mean of the two slopes.
			return 2 / (1 / d[i - 1] + 1 / d[i]);
		});
		let path = `M${xs[0]} ${ys[0]}`;
		for (let i = 0; i < n - 1; i++) {
			const h = (xs[i + 1] - xs[i]) / 3;
			path += ` C${xs[i] + h} ${ys[i] + m[i] * h} ${xs[i + 1] - h} ${ys[i + 1] - m[i + 1] * h} ${xs[i + 1]} ${ys[i + 1]}`;
		}
		return path;
	}

	const lines = $derived(
		shown.map((s) => {
			const values = points.map((p) => p[s.key]);
			const line = curve(values);
			const max = Math.max(...values);
			return { ...s, values, line, area: `${line} L${width} ${H} L0 ${H} Z`, peak: max > 0 ? values.indexOf(max) : -1 };
		})
	);

	// The CV downloads peak label goes under its dot when the Visitors line is close above it.
	function labelBelow(key: Key, i: number) {
		if (key !== 'cvDownloads' || shown.length < 2) return false;
		const py = y(points[i].cvDownloads);
		return py - y(points[i].visitors) < 24 && py + 18 <= H;
	}

	const date = (day: string, year = true) =>
		new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', {
			timeZone: 'UTC',
			day: 'numeric',
			month: 'short',
			...(year ? { year: 'numeric' } : {})
		});
	const labels = $derived.by(() => {
		const n = points.length;
		const idx = range === '7d' ? points.map((_, i) => i) : [0, Math.round(n / 3), Math.round((2 * n) / 3), n - 1];
		return idx.map((i) => ({ i, text: date(points[i].start, range !== '7d') }));
	});
	const tipDate = (p: Point) => (p.start === p.end ? date(p.start) : `Week of ${date(p.start)}`);
	const count = (n: number) => n.toLocaleString('en-US');

	function onMove(e: PointerEvent) {
		const box = (e.currentTarget as SVGElement).getBoundingClientRect();
		const i = Math.round(((e.clientX - box.left) / box.width) * (points.length - 1));
		hover = Math.max(0, Math.min(points.length - 1, i));
	}

	function toggle(key: Key) {
		focus = focus === key ? null : key;
	}

	function onRangeKey(e: KeyboardEvent) {
		const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
		if (!dir) return;
		e.preventDefault();
		const i = ranges.findIndex((r) => r.id === range);
		const next = ranges[(i + dir + ranges.length) % ranges.length];
		range = next.id;
		(e.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus();
	}

	const summary = $derived(
		series.map((s) => `${count(points.reduce((sum, p) => sum + p[s.key], 0))} ${s.label.toLowerCase()}`).join(', ')
	);
</script>

<Card>
	<header class="head">
		<div class="text">
			<h2 class="t-h3">Visits</h2>
			<p class="t-small secondary">{ranges.find((r) => r.id === range)?.subtitle}</p>
		</div>
		<div class="controls">
			<div class="legend">
				{#each series as s (s.key)}
					<button
						type="button"
						class="toggle"
						class:on={focus === s.key}
						class:off={focus && focus !== s.key}
						aria-pressed={focus === s.key}
						title={focus === s.key ? 'Show both' : `Show ${s.label.toLowerCase()} only`}
						onclick={() => toggle(s.key)}
					>
						<span class="dot {s.key}"></span>{s.label}
					</button>
				{/each}
			</div>
			<div class="range" role="radiogroup" aria-label="Time range">
				{#each ranges as r (r.id)}
					<button
						type="button"
						role="radio"
						data-id={r.id}
						aria-checked={range === r.id}
						tabindex={range === r.id ? 0 : -1}
						onclick={() => ((range = r.id), (hover = null))}
						onkeydown={onRangeKey}
					>
						{r.label}
					</button>
				{/each}
			</div>
		</div>
	</header>

	{#if empty}
		<div class="empty" in:fade={{ duration: 150 }}>
			<span class="empty-icon"><ChartLine size={18} /></span>
			<p class="t-small-medium">No activity yet</p>
			<p class="t-caption muted">Visitors and CV downloads will show up here.</p>
		</div>
	{:else}
		<div class="chart" role="img" aria-label="Visits: {summary}.">
			<div class="y" aria-hidden="true" style:--w={count(top).length}>
				{#each ticks as t (t)}<span style:top="{y(t)}px">{count(t)}</span>{/each}
			</div>
			<div class="plot" bind:clientWidth={width}>
				{#if width}
					{#key `${range}-${focus}`}
						<svg
							class="svg"
							width={width}
							height={H + 1}
							in:fade={{ duration: 180 }}
							onpointermove={onMove}
							onpointerleave={() => (hover = null)}
							role="presentation"
						>
							<defs>
								{#each lines as l (l.key)}
									<linearGradient id="{id}-{l.key}" x1="0" y1="0" x2="0" y2="1">
										<stop offset="0" class="stop-top {l.key}" />
										<stop offset="1" class="stop-bottom {l.key}" />
									</linearGradient>
								{/each}
							</defs>
							{#each ticks as t (t)}
								<line class="grid" class:base={t === 0} x1="0" x2={width} y1={y(t) + 0.5} y2={y(t) + 0.5} />
							{/each}
							{#each lines as l (l.key)}
								<path class="area" d={l.area} fill="url(#{id}-{l.key})" />
							{/each}
							{#each lines as l (l.key)}
								<path class="line {l.key}" d={l.line} />
							{/each}
							{#if hover !== null}
								<line class="cursor" x1={x(hover)} x2={x(hover)} y1={TOP - 8} y2={H} />
								{#each lines as l (l.key)}
									<circle class="point {l.key}" cx={x(hover)} cy={y(l.values[hover])} r="4.5" />
								{/each}
							{:else}
								{#each lines as l (l.key)}
									{#if l.peak >= 0}
										{@const px = x(l.peak)}
										{@const py = y(l.values[l.peak])}
										{@const below = labelBelow(l.key, l.peak)}
										<circle class="point {l.key}" cx={px} cy={py} r="4.5" />
										<text
											class="peak"
											x={px}
											y={below ? py + 18 : py - 10}
											text-anchor={px < 12 ? 'start' : px > width - 12 ? 'end' : 'middle'}
										>
											{count(l.values[l.peak])}
										</text>
									{/if}
								{/each}
							{/if}
						</svg>
					{/key}
					{#if hover !== null}
						{@const p = points[hover]}
						<div class="tip" class:flip={x(hover) > width / 2} style:left="{x(hover)}px">
							<span class="t-caption muted">{tipDate(p)}</span>
							{#each lines as l (l.key)}
								<span class="tip-row"><span class="dot {l.key}"></span>{l.label}<b>{count(p[l.key])}</b></span>
							{/each}
						</div>
					{/if}
				{/if}
			</div>
			<div class="x" aria-hidden="true">
				{#each labels as l, n (l.i)}
					<span
						class:first={n === 0}
						class:last={n === labels.length - 1}
						style:left="{points.length > 1 ? (l.i / (points.length - 1)) * 100 : 0}%">{l.text}</span
					>
				{/each}
			</div>
		</div>
	{/if}
</Card>

<style>
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 16px;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}
	.legend {
		display: flex;
		gap: 8px;
	}
	.toggle {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 30px;
		padding: 0 10px;
		border: 1px solid var(--border-default);
		border-radius: 8px;
		background: var(--bg-surface);
		color: var(--text-primary);
		font-size: 12px;
		font-weight: 500;
		white-space: nowrap;
		cursor: pointer;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease,
			color 0.15s ease;
	}
	.toggle:hover {
		border-color: var(--border-strong);
	}
	/* The selected series gets a dark border. */
	.toggle.on,
	.toggle.on:hover {
		border-color: var(--text-primary);
		box-shadow: inset 0 0 0 0.5px var(--text-primary);
	}
	.toggle.off {
		color: var(--text-secondary);
	}
	.dot {
		flex: none;
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}
	.dot.visitors {
		background: var(--accent);
	}
	.dot.cvDownloads {
		background: var(--text-primary);
	}
	.range {
		display: flex;
		align-items: center;
		gap: 2px;
		height: 30px;
		padding: 0 3px;
		border: 1px solid var(--border-default);
		border-radius: 8px;
		background: var(--bg-subtle);
	}
	.range button {
		height: 24px;
		padding: 0 10px;
		border: 1px solid transparent;
		border-radius: 6px;
		background: none;
		color: var(--text-secondary);
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.range button:hover {
		color: var(--text-primary);
	}
	.range button[aria-checked='true'] {
		border-color: var(--border-default);
		background: var(--bg-surface);
		color: var(--text-primary);
	}
	.chart {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: 12px;
		row-gap: 6px;
		font-variant-numeric: tabular-nums;
	}
	.y {
		position: relative;
		width: calc(var(--w, 1) * 1ch);
		height: 201px;
		font-size: 12px;
		line-height: 16px;
		color: var(--text-muted);
	}
	.y span {
		position: absolute;
		left: 0;
		transform: translateY(-50%);
	}
	.plot {
		position: relative;
		height: 201px;
	}
	.svg {
		display: block;
		overflow: visible;
		touch-action: pan-y;
	}
	.grid {
		stroke: var(--border-default);
		stroke-width: 1;
	}
	.grid.base {
		stroke: var(--border-strong);
	}
	.line {
		fill: none;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.line.visitors {
		stroke: var(--accent);
	}
	.line.cvDownloads {
		stroke: var(--text-primary);
	}
	.stop-top.visitors {
		stop-color: var(--accent);
		stop-opacity: 0.28;
	}
	.stop-top.cvDownloads {
		stop-color: var(--text-primary);
		stop-opacity: 0.12;
	}
	.stop-bottom {
		stop-opacity: 0;
	}
	.stop-bottom.visitors {
		stop-color: var(--accent);
	}
	.stop-bottom.cvDownloads {
		stop-color: var(--text-primary);
	}
	.point {
		stroke: var(--bg-surface);
		stroke-width: 2;
	}
	.point.visitors {
		fill: var(--accent);
	}
	.point.cvDownloads {
		fill: var(--text-primary);
	}
	.peak {
		fill: var(--text-primary);
		font-size: 12px;
		font-weight: 600;
	}
	.cursor {
		stroke: var(--text-muted);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}
	.tip {
		position: absolute;
		top: 0;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin-left: 12px;
		padding: 10px 12px;
		border: 1px solid var(--border-default);
		border-radius: 8px;
		background: var(--bg-surface);
		box-shadow: 0 4px 12px rgb(0 0 0 / 8%);
		white-space: nowrap;
		pointer-events: none;
	}
	.tip.flip {
		margin-left: -12px;
		transform: translateX(-100%);
	}
	.tip-row {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		color: var(--text-secondary);
	}
	.tip-row b {
		margin-left: auto;
		padding-left: 16px;
		color: var(--text-primary);
		font-weight: 600;
	}
	.x {
		position: relative;
		grid-column: 2;
		height: 16px;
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
	/* The end labels stay inside the chart. */
	.x span.first {
		transform: none;
	}
	.x span.last {
		transform: translateX(-100%);
	}
	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 223px;
		text-align: center;
	}
	.empty-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		margin-bottom: 6px;
		border-radius: 50%;
		background: var(--bg-subtle);
		color: var(--text-secondary);
	}
	.empty .t-caption {
		max-width: 200px;
	}
	@media (max-width: 560px) {
		.legend {
			order: 2;
		}
	}
</style>
