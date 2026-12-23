<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { tick, untrack } from 'svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import X from '#lib/components/icons/X.svelte';
	import GripVertical from '#lib/components/icons/Grip.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import LogoSearchModal from '#lib/components/admin/LogoSearchModal.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { Sortable } from '#lib/sortable.svelte.ts';
	import { api } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';

	let { data } = $props();
	type Badge = (typeof data.badges)[number];

	let badges = $state<Badge[]>(untrack(() => data.badges));
	let adding = $state(false);
	let list = $state<HTMLElement>();

	const sortable = new Sortable<Badge>({
		items: () => badges,
		set: (items) => (badges = items),
		key: (b) => b.id,
		axis: 'xy',
		onend: async (items) => {
			const res = await api('/admin/api/badges/reorder', 'POST', { ids: items.map((b) => b.id) });
			toast(res.ok ? 'Order saved' : res.message, res.ok ? 'success' : 'error');
			return res.ok;
		}
	});

	async function remove(b: Badge) {
		const before = badges;
		const i = badges.indexOf(b);
		badges = badges.filter((x) => x.id !== b.id);
		// The keyboard moves on to the next badge.
		tick().then(() => list?.querySelectorAll<HTMLElement>('li:not([inert]) .remove')[Math.min(i, badges.length - 1)]?.focus({ preventScroll: true }));
		const res = await api(`/admin/api/badges/${b.id}`, 'DELETE');
		if (res.ok || res.status === 404) toast('Badge removed');
		else {
			badges = before;
			toast(res.message, 'error');
		}
	}

	async function add(r: { ref: string; label: string }) {
		const res = await api<Badge>('/admin/api/badges', 'POST', { name: r.label, icon: r.ref });
		if (!res.ok) return toast(res.message, 'error');
		badges = [...badges, { ...res.data, position: badges.length }];
		toast('Badge added');
	}
</script>

<PageHeader title="Tech stack" subtitle="Manage the skills you show on your site.">
	{#snippet actions()}
		<Button variant="primary" onclick={() => (adding = true)}><Plus size={16} /> Add badge</Button>
	{/snippet}
</PageHeader>

<Card flush>
	<div class="head" id="badges-label">Badges</div>
	<ul class="chips" bind:this={list} {@attach sortable.attach} aria-labelledby="badges-label">
		{#each badges as b, i (b.id)}
			<li
				class="chip"
				class:slot={sortable.dragging === i}
				data-sort-item
				animate:flip={sortable.glide}
				out:fade={{ duration: 120 }}
			>
				<button
					type="button"
					class="grip"
					aria-label="Drag to reorder {b.name}. Or use the arrow keys."
					data-sort-handle
					onkeydown={(e) => sortable.keydown(e, i)}
				>
					<GripVertical size={14} />
				</button>
				<Icon icon={b.icon} svg={b.iconSvg} size={16} />
				<span class="name">{b.name}</span>
				<button type="button" class="remove" aria-label="Remove {b.name}" onclick={() => remove(b)}><X size={14} strokeWidth={1.4} /></button>
			</li>
		{:else}
			<li class="empty t-small muted">No badges yet. Add the languages and tools you use.</li>
		{/each}
	</ul>
</Card>

{#if adding}
	<LogoSearchModal
		title="Add badge"
		count={data.logoCount}
		taken={badges.map((b) => b.icon)}
		onpick={add}
		onclose={() => (adding = false)}
	/>
{/if}

<style>
	/* Same grey header row as the Projects and Social links tables. */
	.head {
		display: flex;
		align-items: center;
		height: 39px;
		padding: 0 20px;
		background: var(--bg-subtle);
		border-bottom: 1px solid var(--border-default);
		font-size: 12px;
		font-weight: 500;
		line-height: 1.5;
		color: var(--text-muted);
	}
	/* Like the other tables, the header row hides on phones. */
	@media (max-width: 760px) {
		.head {
			display: none;
		}
	}
	/* Badges flow across the whole card width. */
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 20px;
		list-style: none;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 35px;
		padding: 0 8px;
		border-radius: 999px;
		background: var(--bg-subtle);
		border: 1px solid var(--border-default);
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
		transition: border-color 0.15s ease;
	}
	.chip:hover {
		border-color: var(--border-strong);
	}
	.chip.slot {
		background: transparent;
		border: 1.5px dashed var(--border-strong);
	}
	.chip.slot > :global(*) {
		visibility: hidden;
	}
	.grip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 33px;
		/* Easy to grab, without pushing the logo away. */
		margin: 0 -4px;
		border-radius: 6px;
		color: var(--text-muted);
		cursor: grab;
		touch-action: none;
	}
	.grip:hover {
		color: var(--text-primary);
	}
	.remove {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		margin: 0 -5px;
		border-radius: 12px;
		color: var(--text-muted);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.remove:hover {
		background: var(--danger-bg);
		color: var(--danger-text);
	}
	.empty {
		padding: 12px 0;
	}
</style>
