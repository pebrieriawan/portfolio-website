<script lang="ts">
	import { arrowKeys } from '#lib/focus.ts';
	import Folder from '#lib/components/icons/Folder.svelte';
	import LinkIcon from '#lib/components/icons/Link.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import OverviewChart, { type ChartPoint } from '#lib/components/admin/OverviewChart.svelte';
	import TopListModal from '#lib/components/admin/TopListModal.svelte';
	import GetLinkModal from '#lib/components/admin/GetLinkModal.svelte';
	import { page } from '$app/state';
	import { callName } from '#lib/names.ts';
	import { clockIn, greeting } from '#lib/timezones.ts';

	let { data } = $props();
	const name = $derived(callName(data.profile.nickname, data.profile.fullName));

	type Range = '7d' | '30d' | '12m';
	type Metric = 'visitors' | 'cvDownloads' | 'social';
	type Day = (typeof data.days)[number];
	interface Row {
		key: string;
		name: string;
		icon: string;
		iconSvg: string | null;
		count: number;
		pct: string;
		blank?: boolean;
	}

	const ranges: { id: Range; label: string; days: number; period: string }[] = [
		{ id: '7d', label: '7 days', days: 7, period: 'the last 7 days' },
		{ id: '30d', label: '30 days', days: 30, period: 'the last 30 days' },
		{ id: '12m', label: '12 months', days: 364, period: 'the last 12 months' }
	];
	const metrics: { id: Metric; label: string; unit: [string, string]; none: string }[] = [
		{ id: 'visitors', label: 'Visitors', unit: ['visitor', 'visitors'], none: 'No visitors' },
		{ id: 'cvDownloads', label: 'CV downloads', unit: ['CV download', 'CV downloads'], none: 'No CV downloads' },
		{ id: 'social', label: 'Social apps', unit: ['visit', 'visits'], none: 'No visits from social apps' }
	];

	let range = $state<Range>('30d');
	let metric = $state<Metric>('visitors');
	let tracking = $state(false);
	let viewAll = $state<'sources' | 'projects' | null>(null);

	const r = $derived(ranges.find((x) => x.id === range)!);
	const m = $derived(metrics.find((x) => x.id === metric)!);
	const current = $derived(data.days.slice(-r.days));
	// The period before, as long as this one. 12 months has none.
	const previous = $derived(range === '12m' ? [] : data.days.slice(-2 * r.days, -r.days));
	const never = $derived(!data.firstVisit);

	const sum = (days: Day[], key: Metric) => days.reduce((s, d) => s + d[key], 0);
	const fmt = (n: number) => n.toLocaleString('en-US');

	/** "+43%" or "−19%" against the period before, or null when that period had nothing. */
	function change(now: number, before: number) {
		if (!before) return null;
		const pct = Math.round(((now - before) / before) * 100);
		return { text: `${pct >= 0 ? '+' : '−'}${Math.abs(pct)}%`, up: pct >= 0 };
	}

	const tabs = $derived(
		metrics.map((x) => {
			const value = sum(current, x.id);
			return { ...x, value, badge: range === '12m' ? null : change(value, sum(previous, x.id)) };
		})
	);

	const sourceInfo = (key: string) => data.sources[key] ?? { name: key, icon: 'app:globe', iconSvg: null };

	// 7 and 30 days show a point per day, 12 months a point per week.
	const points = $derived.by<ChartPoint[]>(() => {
		const breakdown = (days: Day[]) => {
			if (metric !== 'social') return undefined;
			const counts = new Map<string, number>();
			for (const d of days)
				for (const [k, n] of Object.entries(d.sources))
					if (k.startsWith('app:')) counts.set(k, (counts.get(k) ?? 0) + n);
			return [...counts].sort((a, b) => b[1] - a[1]).map(([k, count]) => ({ ...sourceInfo(k), count }));
		};
		if (range !== '12m') {
			return current.map((d) => ({ start: d.day, end: d.day, value: d[metric], breakdown: breakdown([d]) }));
		}
		const list: ChartPoint[] = [];
		for (let i = 0; i < current.length; i += 7) {
			const week = current.slice(i, i + 7);
			list.push({ start: week[0].day, end: week[week.length - 1].day, value: sum(week, metric), breakdown: breakdown(week) });
		}
		return list;
	});

	const emptyText = $derived.by(() => {
		if (never) return metric === 'visitors' ? 'Your first visit starts here' : null;
		return tabs.find((t) => t.id === metric)!.value === 0 ? `${m.none} in ${r.period}` : null;
	});

	// The four cards beside the chart.
	const today = $derived(data.days[data.days.length - 1].visitors);
	const week = $derived(sum(data.days.slice(-7), 'visitors'));
	const weekBadge = $derived(change(week, sum(data.days.slice(-14, -7), 'visitors')));
	const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	// The weekday with the most visitors on average over the last 12 weeks. Waits for 2 weeks of data.
	const bestDay = $derived.by(() => {
		const first = data.firstVisit;
		if (!first) return null;
		const last = data.days[data.days.length - 1].day;
		if ((Date.parse(last) - Date.parse(first)) / 86_400_000 < 14) return null;
		const totals = Array(7).fill(0);
		const counts = Array(7).fill(0);
		for (const d of data.days.slice(-84)) {
			if (d.day < first) continue;
			const w = new Date(`${d.day}T00:00:00Z`).getUTCDay();
			totals[w] += d.visitors;
			counts[w] += 1;
		}
		const avg = totals.map((t, i) => (counts[i] ? t / counts[i] : 0));
		const max = Math.max(...avg);
		return max > 0 ? WEEKDAYS[avg.indexOf(max)] : null;
	});

	/** Share of the total: "25%", "<1%" under half a percent, "0%" for nothing. */
	function pct(count: number, total: number) {
		if (!count || !total) return '0%';
		const p = (count / total) * 100;
		return p < 0.5 ? '<1%' : `${Math.round(p)}%`;
	}

	// Sources with visits in the period, then the places added in Get link (0 visits).
	const sourceRows = $derived.by<Row[]>(() => {
		const counts = new Map<string, number>();
		for (const d of current) for (const [k, n] of Object.entries(d.sources)) counts.set(k, (counts.get(k) ?? 0) + n);
		const seen = [...counts].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
		const total = seen.reduce((s, [, n]) => s + n, 0);
		const rows: Row[] = seen.map(([key, count]) => ({ key, ...sourceInfo(key), count, pct: pct(count, total) }));
		for (const key of data.shortKeys) {
			if (!counts.get(key)) rows.push({ key, ...sourceInfo(key), count: 0, pct: '0%' });
		}
		return rows;
	});
	// Every published project, 0 clicks included, most clicked first.
	const projectRows = $derived.by<Row[]>(() => {
		const counts = new Map<number, number>();
		for (const d of current)
			for (const [id, n] of Object.entries(d.projects)) counts.set(Number(id), (counts.get(Number(id)) ?? 0) + n);
		// Hidden projects aren't listed, so their clicks don't count toward the share.
		const total = data.projects.reduce((s, p) => s + (counts.get(p.id) ?? 0), 0);
		return data.projects
			.map((p) => ({ key: String(p.id), name: p.title, icon: p.icon, iconSvg: p.iconSvg, count: counts.get(p.id) ?? 0, pct: '' }))
			.sort((a, b) => b.count - a.count)
			.map((p) => ({ ...p, pct: pct(p.count, total) }));
	});
	// The cards always show 4 boxes; the rest are placeholders.
	function fill(rows: Row[], name: string): Row[] {
		const blanks = Array.from({ length: Math.max(0, 4 - rows.length) }, (_, i) => ({
			key: `none-${i}`,
			name,
			icon: '',
			iconSvg: null,
			count: 0,
			pct: '0%',
			blank: true
		}));
		return [...rows.slice(0, 4), ...blanks];
	}
	const topSources = $derived(fill(sourceRows, 'No source'));
	const topProjects = $derived(fill(projectRows, 'No project'));

	// The clock follows the time zone in Settings and ticks over on each new minute.
	let now = $state(new Date());
	const clock = $derived(clockIn(data.timeZone, now));
	$effect(() => {
		let timer: ReturnType<typeof setTimeout>;
		const tick = () => {
			now = new Date();
			timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
		};
		tick();
		const wake = () => document.visibilityState === 'visible' && (now = new Date());
		document.addEventListener('visibilitychange', wake);
		return () => {
			clearTimeout(timer);
			document.removeEventListener('visibilitychange', wake);
		};
	});

	function onRangeKey(e: KeyboardEvent) {
		const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!dir) return;
		e.preventDefault();
		const i = ranges.findIndex((x) => x.id === range);
		range = ranges[(i + dir + ranges.length) % ranges.length].id;
		(e.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>(`[data-id="${range}"]`)?.focus();
	}
</script>

{#snippet badge(b: { text: string; up: boolean } | null)}
	{#if b}<span class="badge" class:down={!b.up}>{b.text}</span>{/if}
{/snippet}

{#snippet topCard(title: string, kind: 'sources' | 'projects', rows: Row[], unit: [string, string])}
	<section class="card">
		<div class="top-head">
			<h2>{title}</h2>
			<button type="button" class="view-all" aria-label="View all {kind}" onclick={() => (viewAll = kind)}>View all</button>
		</div>
		<ul class="boxes">
			{#each rows as row (row.key)}
				<li class="box" class:blank={row.blank}>
					<div class="box-name">
						{#if !row.blank}
							<Icon icon={row.icon} svg={row.iconSvg} size={18} />
						{:else if kind === 'sources'}
							<LinkIcon size={18} />
						{:else}
							<Folder size={18} />
						{/if}
						<span title={row.name}>{row.name}</span>
					</div>
					<div class="box-value">
						<span class="num" class:zero={!row.count}>{fmt(row.count)}</span>
						<span class="unit">{row.count === 1 ? unit[0] : unit[1]}</span>
						<span class="pct">{row.pct}</span>
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

<header class="head">
	<div class="title">
		<h1 class="t-h2 hello">{greeting(clock.hour)}, {name}</h1>
		<p class="t-small secondary">
			<time datetime={now.toISOString()}>{clock.date} at {clock.time} {clock.zone}</time>
		</p>
	</div>
	<div class="controls">
		<div class="range" role="radiogroup" aria-label="Date range">
			{#each ranges as x (x.id)}
				<button
					type="button"
					role="radio"
					data-id={x.id}
					aria-checked={range === x.id}
					tabindex={range === x.id ? 0 : -1}
					onclick={() => (range = x.id)}
					onkeydown={onRangeKey}
				>
					{x.label}
				</button>
			{/each}
		</div>
		<button type="button" class="get-link" onclick={() => (tracking = true)}><LinkIcon size={16} strokeWidth={1.5} /> Get link</button>
	</div>
</header>

<div class="cards">
	<div class="split main">
		<section class="card">
			<div class="tabs" role="tablist" aria-label="Chart" {@attach arrowKeys}>
				{#each tabs as t (t.id)}
					<button type="button" role="tab" class="tab" aria-selected={metric === t.id} onclick={() => (metric = t.id)}>
						<span class="tab-label">{t.label}</span>
						<span class="value">
							<span class="num">{fmt(t.value)}</span>
							{@render badge(t.badge)}
						</span>
					</button>
				{/each}
			</div>
			<OverviewChart {points} unit={m.unit} empty={emptyText} {never} />
		</section>

		<section class="card insights" aria-label="Insights">
			<div class="insight">
				<span class="label">Today</span>
				<span class="value">
					<span class="num">{fmt(today)}</span>
					{#if !never}<span class="note">so far</span>{/if}
				</span>
			</div>
			<div class="insight">
				<span class="label">This week</span>
				<span class="value"><span class="num">{fmt(week)}</span>{@render badge(weekBadge)}</span>
			</div>
			<div class="insight">
				<span class="label">Busiest day</span>
				<span class="value"><span class="num" class:dash={!bestDay}>{bestDay ?? '–'}</span></span>
			</div>
			<div class="insight">
				<span class="label">Total visitors</span>
				<span class="value"><span class="num">{fmt(data.totalVisitors)}</span></span>
			</div>
		</section>
	</div>

	<div class="split lists">
		{@render topCard('Top sources', 'sources', topSources, ['visit', 'visits'])}
		{@render topCard('Top projects', 'projects', topProjects, ['click', 'clicks'])}
	</div>
</div>

{#if viewAll === 'sources'}
	<TopListModal
		title="All sources"
		period="Last {r.label}"
		rows={sourceRows}
		unit={['visit', 'visits']}
		emptyTitle={never ? 'No visits yet' : `No visits in ${r.period}`}
		emptyText={never ? 'Waiting for your first visit.' : 'Try a longer period.'}
		onclose={() => (viewAll = null)}
	/>
{:else if viewAll === 'projects'}
	<TopListModal
		title="All projects"
		period="Last {r.label}"
		rows={projectRows}
		unit={['click', 'clicks']}
		emptyTitle="No projects yet"
		emptyText="Publish one to see its clicks."
		onclose={() => (viewAll = null)}
	/>
{/if}

{#if tracking}
	<GetLinkModal
		origin={page.url.origin}
		host={data.tracking.host}
		apps={data.tracking.apps}
		presets={data.tracking.presets}
		links={data.tracking.links}
		onclose={() => (tracking = false)}
	/>
{/if}

<style>
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.title {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.hello {
		font-weight: 500;
		overflow-wrap: anywhere;
	}
	.controls {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.range {
		display: flex;
		gap: 2px;
		padding: 2px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-subtle);
	}
	.range button {
		height: 30px;
		padding: 0 12px;
		border-radius: 6px;
		border: 1px solid transparent;
		font-size: 12px;
		font-weight: 500;
		white-space: nowrap;
		color: var(--text-secondary);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.range button:hover {
		color: var(--text-primary);
	}
	.range button[aria-checked='true'] {
		background: var(--bg-surface);
		border-color: var(--border-default);
		color: var(--text-primary);
	}
	.get-link {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 36px;
		padding: 0 14px;
		border-radius: 8px;
		background: var(--bg-inverse);
		color: var(--text-inverse);
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		transition: opacity 0.15s ease;
	}
	.get-link:hover {
		opacity: 0.88;
	}
	.cards {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.split {
		display: grid;
		gap: 16px;
	}
	.main {
		grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
	}
	.lists {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.card {
		min-width: 0;
		border: 1px solid var(--border-default);
		border-radius: 12px;
		overflow: hidden;
		background: var(--bg-surface);
	}
	.tabs {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		height: 88px;
		background: var(--bg-subtle);
		border-bottom: 1px solid var(--border-default);
	}
	.tab {
		display: flex;
		flex-direction: column;
		min-width: 0;
		margin-bottom: -1px;
		padding: 16px 20px 14px;
		border-bottom: 2px solid transparent;
		text-align: left;
		transition: background-color 0.15s ease;
	}
	.tab + .tab {
		border-left: 1px solid var(--border-default);
	}
	.tab[aria-selected='true'] {
		background: var(--bg-surface);
		border-bottom-color: var(--accent);
	}
	.tab-label,
	.label {
		flex: none;
		font-size: 13px;
		line-height: 21px;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.tab[aria-selected='true'] .tab-label {
		color: var(--text-primary);
	}
	.value {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		height: 34px;
		margin-top: 2px;
	}
	.num {
		font-size: 24px;
		font-weight: 500;
		line-height: 1.4;
		letter-spacing: -0.9px;
		color: var(--text-primary);
		white-space: nowrap;
	}
	.num.dash,
	.num.zero {
		color: var(--text-muted);
	}
	.badge {
		padding: 1px 7px;
		border-radius: 6px;
		background: var(--success-bg);
		color: var(--success-text);
		font-size: 12px;
		font-weight: 500;
		white-space: nowrap;
	}
	.badge.down {
		background: var(--danger-bg);
		color: var(--danger-text);
	}
	.note {
		font-size: 12px;
		color: var(--text-muted);
		white-space: nowrap;
	}
	.insights {
		display: flex;
		flex-direction: column;
	}
	.insight {
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: center;
		min-height: 88px;
		padding: 8px 20px;
	}
	.insight:first-child {
		flex: none;
		height: 88px;
		justify-content: flex-start;
		padding: 16px 20px 14px;
		border-bottom: 1px solid var(--border-default);
	}
	.insight:nth-child(n + 3) {
		border-top: 1px solid var(--border-default);
	}
	.top-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 46px;
		padding: 0 20px;
		border-bottom: 1px solid var(--border-default);
	}
	.top-head h2 {
		margin: 0;
		font-size: 13px;
		font-weight: 500;
	}
	.view-all {
		height: 32px;
		margin-right: -10px;
		padding: 0 10px;
		border-radius: 8px;
		color: var(--text-secondary);
		font-size: 12px;
		transition: background-color 0.15s ease;
	}
	.view-all:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.boxes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.box {
		min-width: 0;
		height: 88px;
		padding: 16px 20px 14px;
	}
	.box:nth-child(2n) {
		border-left: 1px solid var(--border-default);
	}
	.box:nth-child(n + 3) {
		border-top: 1px solid var(--border-default);
	}
	.box-name {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		font-size: 13px;
		line-height: 21px;
		color: var(--text-secondary);
		--app-icon: var(--text-secondary);
	}
	.box-name span {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.box.blank .box-name :global(svg) {
		flex: none;
		color: var(--text-muted);
	}
	/* Empty boxes step back, so the filled ones stand out. */
	.box.blank > div {
		opacity: 0.45;
	}
	.box-value {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 34px;
		margin-top: 2px;
	}
	.unit,
	.pct {
		font-size: 12px;
		color: var(--text-muted);
	}
	.pct {
		margin-left: auto;
	}
	@media (max-width: 1100px) {
		.main {
			grid-template-columns: minmax(0, 1fr);
		}
		/* Insights become 2 columns under the chart. */
		.insights {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.insight,
		.insight:first-child {
			flex: none;
			height: 88px;
			justify-content: flex-start;
			padding: 16px 16px 14px;
			border: 0;
		}
		.insight:nth-child(2n) {
			border-left: 1px solid var(--border-default);
		}
		.insight:nth-child(n + 3) {
			border-top: 1px solid var(--border-default);
		}
	}
	@media (max-width: 760px) {
		.lists {
			grid-template-columns: minmax(0, 1fr);
		}
		.controls {
			gap: 8px;
		}
		/* A compact range and Get link, so the row doesn't fill the screen. */
		.range button {
			height: 28px;
			padding: 0 8px;
		}
		.get-link {
			gap: 6px;
			height: 34px;
			padding: 0 10px;
			font-size: 12px;
		}
		.get-link :global(svg) {
			width: 14px;
			height: 14px;
		}
		.tab {
			padding: 16px 8px 14px 12px;
		}
		/* A very long number pushes its change out of the narrow tab. */
		.tab .value {
			flex-wrap: wrap;
			overflow: hidden;
		}
		.top-head {
			padding: 0 16px;
		}
		.box {
			padding: 16px 16px 14px;
		}
	}
	/* Very small phones: Get link moves under the date range. */
	@media (max-width: 359px) {
		.controls {
			flex-wrap: wrap;
		}
	}
</style>
