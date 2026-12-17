<script lang="ts">
	import Folder from '#lib/components/icons/Folder.svelte';
	import Code from '#lib/components/icons/Code.svelte';
	import Link from '#lib/components/icons/Link.svelte';
	import Eye from '#lib/components/icons/Eye.svelte';
	import Download from '#lib/components/icons/Download.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Github from '#lib/components/icons/Github.svelte';
	import User from '#lib/components/icons/User.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import IconTile from '#lib/components/ui/IconTile.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';
	import VisitsChart from '#lib/components/admin/VisitsChart.svelte';
	import TrackingLinksModal from '#lib/components/admin/TrackingLinksModal.svelte';
	import { page } from '$app/state';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import { clockIn, greeting } from '#lib/timezones.ts';

	let { data } = $props();
	const firstName = $derived(data.profile.fullName.split(' ')[0]);

	const stats = $derived([
		{ label: 'Projects', value: data.counts.projects, icon: Folder },
		{ label: 'Tech stack', value: data.counts.badges, icon: Code },
		{ label: 'Social links', value: data.counts.links, icon: Link },
		{ label: 'Visitors', value: data.counts.visitors, icon: Eye },
		{ label: 'CV downloads', value: data.counts.cvDownloads, icon: Download }
	]);

	// Visits chart: visitors or CV downloads per day.
	type Metric = 'visitors' | 'cvDownloads';
	let metric = $state<Metric>('visitors');
	const metrics: { id: Metric; label: string; unit: [string, string] }[] = [
		{ id: 'visitors', label: 'Visitors', unit: ['visitor', 'visitors'] },
		{ id: 'cvDownloads', label: 'CV downloads', unit: ['CV download', 'CV downloads'] }
	];
	const current = $derived(metrics.find((m) => m.id === metric)!);
	const series = $derived(data.days.map((d) => ({ day: d.day, value: d[metric] })));

	function onMetricKey(e: KeyboardEvent) {
		if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
		e.preventDefault();
		const i = metrics.findIndex((m) => m.id === metric);
		const next = metrics[(i + 1) % metrics.length];
		metric = next.id;
		(e.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus();
	}

	let tracking = $state(false);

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
</script>

<PageHeader title="{greeting(clock.hour)}, {firstName}" subtitle="Here is how your site looks today.">
	{#snippet actions()}
		<div class="clock">
			<time class="clock-time" datetime={now.toISOString()}>{clock.time}<span class="zone">{clock.zone}</span></time>
			<span class="clock-date t-small secondary">{clock.date}</span>
		</div>
	{/snippet}
</PageHeader>

<div class="stats">
	{#each stats as stat (stat.label)}
		<div class="stat">
			<div class="stat-head">
				<span class="t-small secondary">{stat.label}</span>
				<stat.icon size={18} class="stat-icon" />
			</div>
			<span class="value">{formatNumber(stat.value)}</span>
		</div>
	{/each}
</div>

<div class="grid traffic">
	<Card title="Visits" description="Visitors in the last 30 days.">
		{#snippet actions()}
			<div class="chips" role="radiogroup" aria-label="Show">
				{#each metrics as m (m.id)}
					<button
						type="button"
						class="chip"
						role="radio"
						data-id={m.id}
						aria-checked={metric === m.id}
						tabindex={metric === m.id ? 0 : -1}
						onclick={() => (metric = m.id)}
						onkeydown={onMetricKey}
					>
						{m.label}
					</button>
				{/each}
			</div>
		{/snippet}
		<VisitsChart days={series} unit={current.unit} />
	</Card>

	<Card title="Top sources" description="Where visits came from.">
		{#snippet actions()}
			<Tooltip text="Get link">
				<button type="button" class="icon-btn" aria-label="Get link" onclick={() => (tracking = true)}>
					<Link size={18} />
				</button>
			</Tooltip>
		{/snippet}
		{#if data.sources.length}
			<ul class="sources">
				{#each data.sources as s (s.name)}
					<li>
						<span class="source-name t-small" title={s.name}>{s.name}</span>
						<span class="track"><span class="fill" style:width="{(s.count / data.sources[0].count) * 100}%"></span></span>
						<span class="pct t-small muted">{s.percent}%</span>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="no-sources">
				<span class="no-icon"><Eye size={20} /></span>
				<p class="t-small-medium">No visits yet</p>
				<p class="t-caption muted">Share your links to see where visitors come from.</p>
			</div>
		{/if}
	</Card>
</div>

<div class="grid">
	<Card title="Recent projects" description="The last projects you changed.">
		{#if data.recent.length}
			<ul class="recent">
				{#each data.recent as p (p.id)}
					<li>
						<a href="/admin/projects/{p.id}">
							<IconTile icon={p.icon} svg={p.iconSvg} size={36} iconSize={18} />
							<span class="title">{p.title}</span>
							<span class="date t-caption muted">{formatDate(p.updatedAt, data.timeZone)}</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="t-small muted">No projects yet.</p>
		{/if}
	</Card>

	<Card title="Quick actions" description="Common things to change.">
		<div class="quick">
			<Button variant="primary" block href="/admin/projects/new"><Plus size={16} /> Add project</Button>
			<Button block href="/admin/projects?import=1"><Github size={16} /> Import from GitHub</Button>
			<Button block href="/admin/profile"><User size={16} /> Edit profile</Button>
			<Button block href="/admin/social-links"><Link size={16} /> Edit social links</Button>
		</div>
	</Card>
</div>

{#if tracking}
	<TrackingLinksModal
		origin={page.url.origin}
		host={data.tracking.host}
		apps={data.tracking.apps}
		presets={data.tracking.presets}
		links={data.tracking.links}
		onclose={() => (tracking = false)}
	/>
{/if}

<style>
	.clock {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 2px;
		text-align: right;
	}
	.clock-time {
		display: flex;
		align-items: baseline;
		gap: 6px;
		font-size: 20px;
		font-weight: 600;
		line-height: 1.4;
		font-variant-numeric: tabular-nums;
	}
	.zone {
		font-size: 13px;
		font-weight: 400;
		color: var(--text-muted);
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 16px;
	}
	.stat {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 20px;
		border-radius: 12px;
		background: var(--bg-surface);
		border: 1px solid var(--border-card);
		box-shadow: var(--shadow-card);
	}
	.stat-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
	.stat-head :global(.stat-icon) {
		color: var(--text-muted);
	}
	.value {
		font-size: 28px;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.28px;
		font-variant-numeric: tabular-nums;
	}
	.grid {
		display: grid;
		/* Side column stays at the Figma width (360px) on wide screens. */
		grid-template-columns: minmax(0, 1fr) min(360px, 36%);
		gap: 16px;
		align-items: start;
	}
	.traffic {
		align-items: stretch;
	}
	.chips {
		display: flex;
		gap: 8px;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		height: 32px;
		padding: 0 14px;
		border-radius: 999px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		color: var(--text-secondary);
		transition:
			border-color 0.2s ease,
			background-color 0.2s ease,
			color 0.2s ease;
	}
	.chip:hover {
		border-color: var(--border-strong);
		color: var(--text-primary);
	}
	.chip[aria-checked='true'] {
		border-color: var(--bg-inverse);
		background: var(--bg-inverse);
		color: var(--text-inverse);
	}
	.icon-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		color: var(--text-secondary);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.icon-btn:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.sources {
		display: flex;
		flex-direction: column;
		gap: 14px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.sources li {
		display: grid;
		grid-template-columns: 84px minmax(0, 1fr) 40px;
		align-items: center;
		gap: 12px;
	}
	.source-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.track {
		height: 6px;
		border-radius: 3px;
		background: var(--bg-subtle);
		overflow: hidden;
	}
	.fill {
		display: block;
		height: 100%;
		border-radius: 3px;
		background: var(--accent);
		transition: width 0.5s ease;
	}
	.pct {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.no-sources {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		padding: 0 16px;
		text-align: center;
	}
	.no-sources .t-caption {
		max-width: 220px;
	}
	.no-icon {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		margin-bottom: 12px;
		border-radius: 999px;
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.recent {
		display: flex;
		flex-direction: column;
		margin: 0 -8px;
		padding: 0;
		list-style: none;
	}
	.recent a {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px;
		border-radius: 8px;
		transition: background-color 0.15s ease;
	}
	.recent a:hover {
		background: var(--bg-subtle);
	}
	.title {
		flex: 1;
		min-width: 0;
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.quick {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.quick :global(.btn) {
		justify-content: flex-start;
	}
	@media (max-width: 1100px) {
		.stats {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (max-width: 760px) {
		.stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
