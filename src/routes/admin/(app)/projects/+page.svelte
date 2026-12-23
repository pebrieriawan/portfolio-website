<script lang="ts">
	import { flip } from 'svelte/animate';
	import { untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import ImportModal from '#lib/components/admin/ImportModal.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Pencil from '#lib/components/icons/Pencil.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import GripVertical from '#lib/components/icons/Grip.svelte';
	import Github from '#lib/components/icons/Github.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import DeleteProjectDialog from '#lib/components/admin/DeleteProjectDialog.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import IconTile from '#lib/components/ui/IconTile.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';
	import { Sortable } from '#lib/sortable.svelte.ts';
	import { api } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';
	import { formatDate } from '#lib/format.ts';
	import { isGithubUrl } from '#lib/project-source.ts';
	import Globe from '@lucide/svelte/icons/globe';
	import EyeOff from '@lucide/svelte/icons/eye-off';

	let { data } = $props();

	type Row = (typeof data.projects)[number];
	let rows = $state<Row[]>(untrack(() => data.projects));
	$effect(() => {
		rows = data.projects;
	});

	let list = $state<HTMLElement>();
	const sortable = new Sortable<Row>({
		items: () => rows,
		set: (items) => (rows = items),
		key: (p) => p.id,
		container: () => list,
		onend: async (items) => {
			const res = await api('/admin/api/projects/reorder', 'POST', { ids: items.map((p) => p.id) });
			if (res.ok) toast('Order saved. Your site is updated.');
			else {
				toast(res.message, 'error');
				rows = data.projects;
			}
		}
	});

	let importOpen = $state(false);
	function closeImport() {
		importOpen = false;
	}

	let toDelete = $state<Row | null>(null);
	let deleting = $state(false);
	async function confirmDelete() {
		if (!toDelete) return;
		deleting = true;
		const res = await api(`/admin/api/projects/${toDelete.id}`, 'DELETE');
		deleting = false;
		if (!res.ok) return toast(res.message, 'error');
		rows = rows.filter((p) => p.id !== toDelete!.id);
		toast(`${toDelete.title} deleted`);
		toDelete = null;
		await invalidateAll();
	}
</script>

<PageHeader title="Projects" subtitle="Manage the projects visitors see on your site.">
	{#snippet actions()}
		<Button onclick={() => (importOpen = true)}><Github size={16} /> Import from GitHub</Button>
		<Button variant="primary" href="/admin/projects/new"><Plus size={16} /> Add project</Button>
	{/snippet}
</PageHeader>

{#snippet source(url: string)}
	{#if isGithubUrl(url)}<Github size={14} /> GitHub{:else}<span class="globe"><Globe size={14} strokeWidth={1.67} /></span> Website{/if}
{/snippet}

<Card flush>
	<div class="table" role="table" aria-label="Projects">
		<div class="thead" role="row">
			<span role="columnheader">Sort</span>
			<span role="columnheader">Icon</span>
			<span role="columnheader" class="c-project">Project</span>
			<span role="columnheader" class="c-src">Source</span>
			<span role="columnheader" class="c-vis">Visibility</span>
			<span role="columnheader" class="c-date">Last updated</span>
			<span role="columnheader" class="c-act">Actions</span>
		</div>
		<div bind:this={list} role="rowgroup">
			{#each rows as p, i (p.id)}
				<div class="row" class:slot={sortable.dragging === i} role="row" data-sort-item animate:flip={{ duration: 180 }}>
					<div class="c-sort" role="cell">
						<button
							type="button"
							class="grip"
							aria-label="Drag to reorder {p.title}. Or use the arrow keys."
							data-sort-handle
							onpointerdown={(e) => sortable.start(e, i)}
							onkeydown={(e) => sortable.keydown(e, i)}
						>
							<GripVertical size={16} />
						</button>
					</div>
					<div class="c-icon" role="cell">
						<span class="thumb">
							<IconTile icon={p.icon} svg={p.iconSvg} />
							<!-- On phones the Visibility column is hidden, so a hidden project gets a mark on its icon. -->
							{#if !p.published}<span class="hidden-mark" title="Hidden"><EyeOff size={12} strokeWidth={1.2} /></span>{/if}
						</span>
					</div>
					<div class="c-project" role="cell">
						<div class="text">
							<a class="title" href="/admin/projects/{p.id}">{p.title}</a>
							<span class="desc">{p.description}</span>
							<span class="source phone">{@render source(p.githubUrl)}</span>
						</div>
					</div>
					<div class="c-src" role="cell"><span class="source">{@render source(p.githubUrl)}</span></div>
					<div class="c-vis" role="cell">
						{#if p.published}
							<StatusBadge tone="info">Published</StatusBadge>
						{:else}
							<StatusBadge>Hidden</StatusBadge>
						{/if}
					</div>
					<div class="c-date t-caption secondary" role="cell">{formatDate(p.updatedAt, data.timeZone)}</div>
					<div class="c-act" role="cell">
						<Tooltip text="Edit">
							<Button variant="ghost" iconOnly href="/admin/projects/{p.id}" aria-label="Edit {p.title}">
								<Pencil size={18} />
							</Button>
						</Tooltip>
						<Tooltip text="Delete">
							<Button variant="ghost" iconOnly aria-label="Delete {p.title}" onclick={() => (toDelete = p)}>
								<Trash size={18} />
							</Button>
						</Tooltip>
					</div>
				</div>
			{:else}
				<div class="empty t-small muted">No projects yet. Add one, or import your repositories from GitHub.</div>
			{/each}
		</div>
	</div>
</Card>

{#if importOpen}
	<ImportModal onclose={closeImport} />
{/if}

{#if toDelete}
	<DeleteProjectDialog project={toDelete} {deleting} onconfirm={confirmDelete} onclose={() => (toDelete = null)} />
{/if}

<style>
	.table {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.thead,
	.row {
		display: grid;
		grid-template-columns: 32px 40px minmax(0, 1fr) 110px 140px 140px 76px;
		align-items: center;
		gap: 16px;
		padding: 0 16px;
	}
	.thead {
		height: 39px;
		background: var(--bg-subtle);
		border-bottom: 1px solid var(--border-default);
		font-size: 12px;
		font-weight: 500;
		line-height: 1.5;
		color: var(--text-muted);
	}
	.row {
		min-height: 64px;
		padding-top: 11px;
		padding-bottom: 11px;
		border-bottom: 1px solid var(--border-default);
		background: var(--bg-surface);
		transition: background-color 0.15s ease;
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row:hover {
		background: color-mix(in srgb, var(--bg-subtle) 50%, var(--bg-surface));
	}
	.row.slot {
		background: var(--bg-subtle);
		outline: 1.5px dashed var(--border-strong);
		outline-offset: -6px;
		border-radius: 10px;
	}
	.row.slot > * {
		opacity: 0;
	}
	.c-sort,
	.c-icon {
		display: flex;
		align-items: center;
	}
	.c-project {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	.grip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 32px;
		margin-left: -4px;
		border-radius: 6px;
		color: var(--text-muted);
		cursor: grab;
		touch-action: none;
		flex: none;
	}
	.grip:hover {
		color: var(--text-primary);
		background: var(--bg-subtle);
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.title {
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.title:hover {
		text-decoration: underline;
	}
	.desc {
		font-size: 12px;
		line-height: 1.5;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	/* Left aligned, so the Actions header starts over the Edit button. */
	.c-act {
		display: flex;
		justify-content: flex-start;
		gap: 4px;
	}
	.empty {
		padding: 32px 20px;
		text-align: center;
	}
	.source {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		line-height: 18px;
		color: var(--text-secondary);
		white-space: nowrap;
	}
	/* The GitHub mark is dark, the globe takes the text color. */
	.source :global(svg) {
		color: var(--text-primary);
	}
	.globe :global(svg) {
		color: var(--text-secondary);
	}
	.source.phone {
		display: none;
	}
	.thumb {
		position: relative;
		display: inline-flex;
	}
	.hidden-mark {
		position: absolute;
		left: 26px;
		top: 26px;
		display: none;
		align-items: center;
		justify-content: center;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		color: var(--text-primary);
	}
	@media (max-width: 1100px) and (min-width: 761px) {
		.thead,
		.row {
			grid-template-columns: 32px 40px minmax(0, 1fr) 110px 110px 76px;
		}
		.c-date {
			display: none;
		}
	}
	@media (max-width: 760px) {
		.thead {
			display: none;
		}
		.c-src {
			display: none;
		}
		.source.phone {
			display: inline-flex;
		}
		.hidden-mark {
			display: inline-flex;
		}
		.row {
			grid-template-columns: 16px 40px minmax(0, 1fr) 76px;
			gap: 12px;
			padding: 12px 8px 12px 12px;
		}
		.text {
			gap: 4px;
		}
		.c-date,
		.c-vis {
			display: none;
		}
	}
</style>
