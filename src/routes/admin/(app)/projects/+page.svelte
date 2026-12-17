<script lang="ts">
	import { flip } from 'svelte/animate';
	import { untrack } from 'svelte';
	import { invalidateAll, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import ImportModal from '#lib/components/admin/ImportModal.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Pencil from '#lib/components/icons/Pencil.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import GripVertical from '#lib/components/icons/Grip.svelte';
	import Github from '#lib/components/icons/Github.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import DangerIcon from '#lib/components/admin/DangerIcon.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import IconTile from '#lib/components/ui/IconTile.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';
	import { Sortable } from '#lib/sortable.svelte.ts';
	import { api } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';
	import { formatDate } from '#lib/format.ts';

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

	// Opened by the button, or by /admin/projects?import=1 (e.g. from Overview).
	let importOpen = $state(untrack(() => page.url.searchParams.has('import')));
	function closeImport() {
		importOpen = false;
		if (page.url.searchParams.has('import')) replaceState('/admin/projects', {});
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

<PageHeader title="Projects" subtitle="Add, edit, reorder, or hide the projects on your site.">
	{#snippet actions()}
		<Button onclick={() => (importOpen = true)}><Github size={16} /> Import from GitHub</Button>
		<Button variant="primary" href="/admin/projects/new"><Plus size={16} /> Add project</Button>
	{/snippet}
</PageHeader>

<Card flush>
	<div class="table" role="table" aria-label="Projects">
		<div class="thead" role="row">
			<span role="columnheader" class="c-project">Project</span>
			<span role="columnheader" class="c-vis">Visibility</span>
			<span role="columnheader" class="c-date">Updated</span>
			<span role="columnheader" class="c-act">Actions</span>
		</div>
		<div bind:this={list} role="rowgroup">
			{#each rows as p, i (p.id)}
				<div class="row" class:slot={sortable.dragging === i} role="row" data-sort-item animate:flip={{ duration: 180 }}>
					<div class="c-project" role="cell">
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
						<IconTile icon={p.icon} svg={p.iconSvg} />
						<div class="text">
							<a class="title" href="/admin/projects/{p.id}">{p.title}</a>
							<span class="desc">{p.description}</span>
						</div>
					</div>
					<div class="c-vis" role="cell">
						{#if p.published}
							<StatusBadge tone="info">Published</StatusBadge>
						{:else}
							<StatusBadge>Hidden</StatusBadge>
						{/if}
					</div>
					<div class="c-date t-small secondary" role="cell">{formatDate(p.updatedAt, data.timeZone)}</div>
					<div class="c-act" role="cell">
						<Tooltip text="Edit">
							<Button size="sm" variant="ghost" iconOnly href="/admin/projects/{p.id}" aria-label="Edit {p.title}">
								<Pencil size={16} />
							</Button>
						</Tooltip>
						<Tooltip text="Delete">
							<Button size="sm" variant="ghost" iconOnly aria-label="Delete {p.title}" onclick={() => (toDelete = p)}>
								<Trash size={16} />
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
	<Modal
		title="Delete this project?"
		description="{toDelete.title} will be removed from your site and from this list. This can't be undone."
		onclose={() => (toDelete = null)}
	>
		{#snippet icon()}<DangerIcon />{/snippet}
		<p class="hint t-small">Want to keep it for later? Set it to Hidden instead.</p>
		{#snippet footer()}
			<Button onclick={() => (toDelete = null)}>Cancel</Button>
			<Button variant="danger" loading={deleting} onclick={confirmDelete}>
				{#if !deleting}<Trash size={16} />{/if} Delete project
			</Button>
		{/snippet}
	</Modal>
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
		grid-template-columns: minmax(0, 1fr) 120px 130px 92px;
		align-items: center;
		gap: 16px;
		padding: 0 20px;
	}
	.thead {
		height: 40px;
		background: var(--bg-subtle);
		border-bottom: 1px solid var(--border-default);
		font-size: 12px;
		font-weight: 500;
		line-height: 1.5;
		color: var(--text-muted);
	}
	.row {
		min-height: 72px;
		padding-top: 12px;
		padding-bottom: 12px;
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
	.c-project {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}
	.grip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 32px;
		margin-left: -6px;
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
	.c-act {
		display: flex;
		justify-content: flex-end;
		gap: 4px;
	}
	.thead .c-act {
		justify-content: flex-end;
	}
	.empty {
		padding: 32px 20px;
		text-align: center;
	}
	.hint {
		padding: 10px 12px;
		border-radius: 8px;
		background: var(--bg-subtle);
		color: var(--text-secondary);
	}
	@media (max-width: 760px) {
		.thead {
			display: none;
		}
		.row {
			grid-template-columns: minmax(0, 1fr) auto;
			padding: 12px 16px;
		}
		.c-date,
		.c-vis {
			display: none;
		}
	}
</style>
