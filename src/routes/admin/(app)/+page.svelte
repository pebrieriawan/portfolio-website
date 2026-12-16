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
	import { formatDate, formatNumber } from '#lib/format.ts';

	let { data } = $props();
	const firstName = $derived(data.profile.fullName.split(' ')[0]);

	const stats = $derived([
		{ label: 'Projects', value: data.counts.projects, icon: Folder },
		{ label: 'Tech stack', value: data.counts.badges, icon: Code },
		{ label: 'Social links', value: data.counts.links, icon: Link },
		{ label: 'Visitors', value: data.counts.visitors, icon: Eye },
		{ label: 'CV downloads', value: data.counts.cvDownloads, icon: Download }
	]);
</script>

<PageHeader title="Welcome back, {firstName}" subtitle="Here is how your site looks today." />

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

<div class="grid">
	<Card title="Recent projects" description="The last projects you changed.">
		{#if data.recent.length}
			<ul class="recent">
				{#each data.recent as p (p.id)}
					<li>
						<a href="/admin/projects/{p.id}">
							<IconTile icon={p.icon} svg={p.iconSvg} size={36} iconSize={18} />
							<span class="title">{p.title}</span>
							<span class="date t-caption muted">{formatDate(p.updatedAt)}</span>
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

<style>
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
		grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
		gap: 16px;
		align-items: start;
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
