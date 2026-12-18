<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { untrack } from 'svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import GripVertical from '#lib/components/icons/Grip.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import LinkModal from '#lib/components/admin/LinkModal.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Toggle from '#lib/components/ui/Toggle.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';
	import IconTile from '#lib/components/ui/IconTile.svelte';
	import LinkIcon from '#lib/components/icons/Link.svelte';
	import Pencil from '#lib/components/icons/Pencil.svelte';
	import ExternalLink from '#lib/components/icons/ExternalLink.svelte';
	import Mail from '#lib/components/icons/Mail.svelte';
	import ArrowRight from '#lib/components/icons/ArrowRight.svelte';
	import { displayLink } from '#lib/platforms.ts';
	import { Sortable } from '#lib/sortable.svelte.ts';
	import { api } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';

	let { data } = $props();
	type Link = (typeof data.links)[number];

	let links = $state<Link[]>(untrack(() => data.links.map((l) => ({ ...l }))));
	let adding = $state(false);
	let editing = $state<Link | null>(null);
	// Send email and Get in touch use the first Email entry, so the note goes there.
	const siteEmailId = $derived(links.find((l) => /^mailto:/i.test(l.url))?.id);
	const hasEmail = (except?: number) => links.some((l) => l.platform === 'email' && l.id !== except);
	let list = $state<HTMLElement>();

	const sortable = new Sortable<Link>({
		items: () => links,
		set: (items) => (links = items),
		key: (l) => l.id,
		container: () => list,
		onend: async (items) => {
			const res = await api('/admin/api/social/reorder', 'POST', { ids: items.map((l) => l.id) });
			toast(res.ok ? 'Order saved' : res.message, res.ok ? 'success' : 'error');
		}
	});

	async function patch(link: Link, changes: Record<string, unknown>, done: string) {
		const res = await api<{ iconSvg?: string }>(`/admin/api/social/${link.id}`, 'PATCH', changes);
		if (!res.ok) {
			toast(res.message, 'error');
			return false;
		}
		toast(done);
		return true;
	}

	async function save(changes: { platform: string; label: string; url: string; icon?: string }) {
		const link = editing!;
		const res = await api<Partial<Link> & { iconSvg?: string }>(`/admin/api/social/${link.id}`, 'PATCH', changes);
		if (!res.ok) return res.message;
		const { platform, label, url, icon, iconSvg } = res.data;
		Object.assign(link, { label, url }, platform ? { platform } : {}, icon ? { icon, iconSvg } : {});
		editing = null;
		toast('Link saved');
		return null;
	}

	async function remove(link: Link) {
		const before = links;
		links = links.filter((l) => l.id !== link.id);
		const res = await api(`/admin/api/social/${link.id}`, 'DELETE');
		if (res.ok) toast('Link removed');
		else {
			links = before;
			toast(res.message, 'error');
		}
	}

	async function add(link: { platform: string; label: string; url: string; icon?: string }) {
		const res = await api<Link>('/admin/api/social', 'POST', link);
		if (!res.ok) return res.message;
		links = [...links, res.data];
		adding = false;
		toast('Link added');
		return null;
	}
</script>

<PageHeader title="Social links" subtitle={'The buttons under "Find me on" and in the mobile menu.'}>
	{#snippet actions()}
		<Button variant="primary" onclick={() => (adding = true)}><Plus size={16} /> Add link</Button>
	{/snippet}
</PageHeader>

<div class="table-wrap">
<Card flush>
	<div class="thead">
		<span>Sort</span>
		<span>Icon</span>
		<span>Label</span>
		<span>Link</span>
		<span>Show</span>
		<span>Actions</span>
	</div>
	<ul class="rows" bind:this={list}>
		{#each links as link, i (link.id)}
			<li class="row" class:slot={sortable.dragging === i} data-sort-item animate:flip={{ duration: 180 }} out:fade={{ duration: 120 }}>
				<div class="lead">
					<button
						type="button"
						class="grip"
						aria-label="Drag to reorder {link.label}. Or use the arrow keys."
						data-sort-handle
						onpointerdown={(e) => sortable.start(e, i)}
						onkeydown={(e) => sortable.keydown(e, i)}
					>
						<GripVertical size={16} />
					</button>
					<IconTile icon={link.icon} svg={link.iconSvg} size={36} iconSize={18} />
				</div>
				<span class="label">{link.label}</span>
				<div class="url-cell">
					<a class="url" href={link.url} target="_blank" rel="noopener noreferrer">
						<span class="url-text">{displayLink(link.url)}</span>
						<ExternalLink size={12} class="url-arrow" />
					</a>
					{#if link.id === siteEmailId}
						<span class="note">
							<LinkIcon size={12} />Same address for the
							<span class="token"><Mail size={12} />Send email</span>
							and
							<span class="token"><ArrowRight size={12} />Get in touch</span>
							buttons.
						</span>
					{/if}
				</div>
				<div class="c-show">
					<Toggle
						checked={link.visible}
						onchange={async (v) => {
							link.visible = v;
							if (!(await patch(link, { visible: v }, v ? 'Link shown on your site' : 'Link hidden'))) link.visible = !v;
						}}
					/>
				</div>
				<div class="c-act">
					<Tooltip text="Edit">
						<Button size="sm" variant="ghost" iconOnly aria-label="Edit {link.label}" onclick={() => (editing = link)}>
							<Pencil size={16} />
						</Button>
					</Tooltip>
					<Tooltip text="Remove">
						<Button size="sm" variant="ghost" iconOnly aria-label="Remove {link.label}" onclick={() => remove(link)}>
							<Trash size={16} />
						</Button>
					</Tooltip>
				</div>
			</li>
		{:else}
			<li class="empty t-small muted">No links yet. Add GitHub, LinkedIn or your email.</li>
		{/each}
	</ul>
</Card>
</div>

{#if adding}
	<LinkModal
		platforms={data.platforms}
		customIcons={data.customIcons}
		hideEmail={hasEmail()}
		onsave={add}
		onclose={() => (adding = false)}
	/>
{/if}

{#if editing}
	<LinkModal
		platforms={data.platforms}
		customIcons={data.customIcons}
		link={editing}
		hideEmail={hasEmail(editing.id)}
		onsave={save}
		onclose={() => (editing = null)}
	/>
{/if}


<style>
	.table-wrap {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.thead,
	.row {
		display: grid;
		grid-template-columns: 32px 40px minmax(0, 200px) minmax(0, 1fr) 56px 68px;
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
		color: var(--text-muted);
	}
	.rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.row {
		min-height: 64px;
		padding-top: 12px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--border-default);
		background: var(--bg-surface);
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row.slot {
		background: var(--bg-subtle);
		outline: 1.5px dashed var(--border-strong);
		outline-offset: -6px;
		border-radius: 10px;
	}
	.row.slot > :global(*) {
		visibility: hidden;
	}
	/* On wide screens the grip and the logo each sit in their own column (Sort, Icon). */
	.lead {
		display: contents;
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
	}
	.grip:hover {
		color: var(--text-primary);
	}
	.label,
	.url-text {
		font-size: 13px;
		line-height: 1.6;
		color: var(--text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.label {
		font-weight: 500;
	}
	/* Opens the link in a new tab. Hover underlines it and shows a small arrow. */
	.url {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		align-self: flex-start;
		max-width: 100%;
		min-width: 0;
		border-radius: 4px;
		color: var(--text-primary);
	}
	.url :global(.url-arrow) {
		flex: none;
		color: var(--text-muted);
		opacity: 0;
		transition: opacity 0.15s ease;
	}
	.url:hover .url-text,
	.url:focus-visible .url-text {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.url:hover :global(.url-arrow),
	.url:focus-visible :global(.url-arrow) {
		opacity: 1;
	}
	.url:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.note {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--text-muted);
	}
	/* Small grey chips naming the two buttons that use this address. */
	.token {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		height: 20px;
		padding: 0 6px;
		border-radius: 4px;
		border: 1px solid var(--border-default);
		background: var(--bg-subtle);
		color: var(--text-secondary);
		font-weight: 500;
		white-space: nowrap;
	}
	.url-cell {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	.c-show {
		display: flex;
		justify-content: flex-start;
	}
	/* Left aligned, so the Actions header starts over the Edit button. */
	.c-act {
		display: flex;
		gap: 4px;
	}
	.empty {
		padding: 32px 20px;
		text-align: center;
	}
	@media (max-width: 760px) {
		.thead {
			display: none;
		}
		.row {
			grid-template-columns: 76px minmax(0, 1fr) auto;
			grid-template-areas: 'lead label show' 'url url del';
			gap: 12px;
			padding: 12px 16px;
		}
		.lead {
			display: flex;
			align-items: center;
			gap: 4px;
			grid-area: lead;
		}
		.row > .label {
			grid-area: label;
		}
		.url-cell {
			grid-area: url;
		}
		.c-show {
			grid-area: show;
		}
		.c-act {
			grid-area: del;
		}
	}
</style>
