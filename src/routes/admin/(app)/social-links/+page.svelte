<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { untrack } from 'svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import GripVertical from '#lib/components/icons/Grip.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import AddLinkModal from '#lib/components/admin/AddLinkModal.svelte';
	import LogoSearchModal from '#lib/components/admin/LogoSearchModal.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Toggle from '#lib/components/ui/Toggle.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';
	import IconTile from '#lib/components/ui/IconTile.svelte';
	import LinkIcon from '#lib/components/icons/Link.svelte';
	import { Sortable } from '#lib/sortable.svelte.ts';
	import { api } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';

	let { data } = $props();
	type Link = (typeof data.links)[number] & { error?: string | null };

	let links = $state<Link[]>(untrack(() => data.links.map((l) => ({ ...l }))));
	// Last saved values, to know what changed when a field loses focus.
	let saved = new Map(untrack(() => data.links.map((l) => [l.id, { label: l.label, url: l.url }])));
	let adding = $state(false);
	let iconFor = $state<Link | null>(null);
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
			link.error = res.message;
			toast(res.message, 'error');
			return false;
		}
		link.error = null;
		toast(done);
		return true;
	}

	async function saveField(link: Link, field: 'label' | 'url') {
		const before = saved.get(link.id)!;
		const value = link[field].trim();
		if (value === before[field]) return;
		if (await patch(link, { [field]: value }, 'Link saved')) {
			saved.set(link.id, { ...before, [field]: value });
			if (field === 'url' && link.platform === 'email' && !/^mailto:/i.test(value)) link.url = `mailto:${value}`;
		}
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

	async function add(link: { platform: string; label: string; url: string; icon: string }) {
		const res = await api<Link>('/admin/api/social', 'POST', link);
		if (!res.ok) return res.message;
		links = [...links, res.data];
		saved.set(res.data.id, { label: res.data.label, url: res.data.url });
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
					<Tooltip text="Change logo">
						<button type="button" class="tile-btn" aria-label="Change logo for {link.label}" onclick={() => (iconFor = link)}>
							<IconTile icon={link.icon} svg={link.iconSvg} size={36} iconSize={18} />
						</button>
					</Tooltip>
				</div>
				<input
					class="inline"
					aria-label="Label"
					bind:value={link.label}
					maxlength="30"
					onblur={() => saveField(link, 'label')}
					onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
				/>
				<div class="url-cell">
					<div class="url-field" class:shared={link.platform === 'email'}>
						<input
							class="inline"
							class:invalid={!!link.error}
							aria-label="Link"
							bind:value={link.url}
							onblur={() => saveField(link, 'url')}
							onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
							oninput={() => (link.error = null)}
						/>
						{#if link.platform === 'email'}
							<span class="used">
								<Tooltip text="Also used by Send email and Get in touch." placement="top">
									<button
										type="button"
										class="used-badge"
										aria-label="Used in 3 places. Also used by Send email and Get in touch."
									>
										<LinkIcon size={12} />Used in 3 places
									</button>
								</Tooltip>
							</span>
						{/if}
					</div>
					{#if link.error}<span class="err t-caption">{link.error}</span>{/if}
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
				<Tooltip text="Remove">
					<Button size="sm" variant="ghost" iconOnly aria-label="Remove {link.label}" onclick={() => remove(link)}>
						<Trash size={16} />
					</Button>
				</Tooltip>
			</li>
		{:else}
			<li class="empty t-small muted">No links yet. Add GitHub, LinkedIn or your email.</li>
		{/each}
	</ul>
</Card>
</div>

{#if adding}
	<AddLinkModal platforms={data.platforms} onadd={add} onclose={() => (adding = false)} />
{/if}

{#if iconFor}
	<LogoSearchModal
		title="Change logo"
		count={data.logoCount}
		actionLabel="Use"
		initialQuery={iconFor.label}
		taken={[iconFor.icon]}
		onpick={async (r) => {
			const link = iconFor!;
			if (await patch(link, { icon: r.ref }, 'Logo updated')) {
				link.icon = r.ref;
				link.iconSvg = r.svg;
				iconFor = null;
			}
		}}
		onclose={() => (iconFor = null)}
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
		grid-template-columns: 32px 40px minmax(0, 200px) minmax(0, 1fr) 56px 52px;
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
	.tile-btn {
		display: inline-flex;
		border-radius: 6px;
		transition: transform 0.12s ease;
	}
	.tile-btn:hover {
		transform: translateY(-1px);
	}
	.inline {
		width: 100%;
		height: 36px;
		padding: 0 10px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		color: var(--text-primary);
		transition: border-color 0.15s ease;
	}
	.inline:hover {
		border-color: var(--border-strong);
	}
	.inline:focus {
		outline: none;
		border-color: var(--accent);
	}
	.inline.invalid {
		border-color: var(--danger-solid);
	}
	.url-field {
		position: relative;
	}
	.url-field.shared .inline {
		padding-right: 148px;
	}
	/* Sits inside the Email link field, at its right end. */
	.used {
		position: absolute;
		top: 50%;
		right: 7px;
		transform: translateY(-50%);
		display: inline-flex;
	}
	.used-badge {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		height: 22px;
		padding: 0 8px;
		border-radius: 6px;
		background: var(--neutral-bg);
		color: var(--neutral-text);
		font-size: 12px;
		font-weight: 500;
		line-height: 1.5;
		white-space: nowrap;
		cursor: default;
	}
	.used-badge:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
	.url-cell {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	.err {
		color: var(--danger-text);
	}
	.c-show {
		display: flex;
		justify-content: flex-start;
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
		.row > input {
			grid-area: label;
		}
		.url-cell {
			grid-area: url;
		}
		.c-show {
			grid-area: show;
		}
	}
</style>
