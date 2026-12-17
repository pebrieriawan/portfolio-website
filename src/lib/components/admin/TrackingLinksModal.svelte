<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade, fly } from 'svelte/transition';
	import { untrack } from 'svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import Copy from '#lib/components/icons/Copy.svelte';
	import QrCode from '#lib/components/icons/QrCode.svelte';
	import LinkIcon from '#lib/components/icons/Link.svelte';
	import Spinner from '#lib/components/ui/Spinner.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import QrModal from './QrModal.svelte';
	import { api } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';

	type WithSvg<T> = T & { iconSvg: string | null };
	type App = WithSvg<{ id: string; name: string; icon: string }>;
	type Preset = WithSvg<{ slug: string; name: string; icon: string }>;
	type Short = WithSvg<{ id: number; slug: string; name: string; icon: string; visits: number }>;

	interface Props {
		origin: string;
		host: string;
		apps: App[];
		presets: Preset[];
		links: Short[];
		onclose: () => void;
	}
	let { origin, host, apps, presets, links: initial, onclose }: Props = $props();

	let links = $state<Short[]>(untrack(() => initial.map((l) => ({ ...l }))));
	let fresh = $state<number[]>([]);

	// "Add short link" turns into a search field; picking a source adds its link right away.
	let open = $state(false);
	let q = $state('');
	let activeIndex = $state(0);
	let adding = $state(false);
	let addError = $state<string | null>(null);
	let input = $state<HTMLInputElement>();
	let field = $state<HTMLDivElement>();
	let addButton = $state<HTMLButtonElement>();

	const takenSlugs = $derived(new Set(links.map((l) => l.slug)));
	const takenNames = $derived(new Set(links.map((l) => l.name.toLowerCase())));
	const query = $derived(q.trim().toLowerCase());
	const freePresets = $derived(
		presets.filter((p) => !takenSlugs.has(p.slug) && p.name.toLowerCase().includes(query))
	);
	const appMatches = $derived(apps.filter((a) => a.name.toLowerCase().includes(query)));
	const custom = $derived(
		query &&
			!presets.some((p) => p.name.toLowerCase() === query) &&
			!apps.some((a) => a.name.toLowerCase() === query) &&
			!takenNames.has(query)
			? q.trim()
			: null
	);

	type Option = { key: string; name: string; preset?: Preset };
	const options = $derived<Option[]>([
		...freePresets.map((p) => ({ key: `p-${p.slug}`, name: p.name, preset: p })),
		...(custom ? [{ key: 'custom', name: custom }] : [])
	]);

	const countText = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

	function openPicker() {
		open = true;
		q = '';
		activeIndex = 0;
		addError = null;
		setTimeout(() => input?.focus(), 0);
	}

	function closePicker(focus = false) {
		open = false;
		q = '';
		if (focus) setTimeout(() => addButton?.focus(), 0);
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			closePicker(true);
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const n = options.length;
			if (n) activeIndex = (activeIndex + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const o = options[activeIndex];
			if (o) add(o.name);
		}
	}

	$effect(() => {
		if (activeIndex >= options.length) activeIndex = 0;
	});

	$effect(() => {
		if (!open) return;
		const away = (e: PointerEvent) => {
			if (field && !field.contains(e.target as Node)) closePicker();
		};
		document.addEventListener('pointerdown', away);
		return () => document.removeEventListener('pointerdown', away);
	});

	async function add(name: string) {
		if (adding) return;
		adding = true;
		addError = null;
		const res = await api<Short>('/admin/api/tracking', 'POST', { name });
		adding = false;
		if (!res.ok) {
			addError = res.message;
			return;
		}
		links = [res.data, ...links];
		fresh = [...fresh, res.data.id];
		closePicker(true);
		toast(`Added ${host}/${res.data.slug}`);
	}

	async function copy(text: string) {
		try {
			await navigator.clipboard.writeText(text);
			toast('Link copied');
		} catch {
			toast('Could not copy. Select the link and copy it yourself.', 'error');
		}
	}

	// Delete, after a yes.
	let removing = $state<Short | null>(null);
	let busy = $state(false);
	async function remove() {
		if (!removing) return;
		busy = true;
		const link = removing;
		const res = await api(`/admin/api/tracking/${link.id}`, 'DELETE');
		busy = false;
		if (!res.ok) return toast(res.message, 'error');
		links = links.filter((l) => l.id !== link.id);
		removing = null;
		toast('Short link deleted');
	}

	let qr = $state<{ url: string; label: string; file: string } | null>(null);
</script>

<Modal
	title="Tracking links"
	description="See where your visitors come from."
	width={560}
	onclose={() => !qr && !removing && onclose()}
>
	<section class="section">
		<div class="section-head">
			<h3 class="t-small-medium">Main link</h3>
			<span class="t-caption muted">Detected automatically</span>
		</div>
		<div class="main">
			<span class="main-icon"><LinkIcon size={20} /></span>
			<div class="main-text">
				<span class="main-host">{host}</span>
				<span class="apps">
					{#each apps as a (a.id)}
						<span title={a.name}><Icon icon={a.icon} svg={a.iconSvg} size={16} alt={a.name} /></span>
					{/each}
					<span class="t-caption muted">and more</span>
				</span>
			</div>
			<div class="actions">
				<Tooltip text="Copy link">
					<Button size="sm" variant="ghost" iconOnly aria-label="Copy {host}" onclick={() => copy(origin)}>
						<Copy size={16} />
					</Button>
				</Tooltip>
				<Tooltip text="QR code">
					<Button
						size="sm"
						variant="ghost"
						iconOnly
						aria-label="QR code for {host}"
						onclick={() => (qr = { url: origin, label: host, file: 'qr-main-link.png' })}
					>
						<QrCode size={16} />
					</Button>
				</Tooltip>
			</div>
		</div>
	</section>

	<section class="section">
		<div class="section-head">
			<h3 class="t-small-medium">Short links</h3>
			<span class="t-caption muted">{countText(links.length, 'link', 'links')}</span>
		</div>
		<p class="t-caption muted desc">For sites that hide where visitors come from.</p>

		<div class="picker" bind:this={field}>
			{#if open}
				<div class="search">
					{#if adding}<Spinner size={16} />{:else}<Search size={16} />{/if}
					<input
						bind:this={input}
						bind:value={q}
						role="combobox"
						aria-label="Where will you share it?"
						aria-expanded="true"
						aria-controls="source-list"
						aria-autocomplete="list"
						aria-activedescendant={options[activeIndex] ? `opt-${options[activeIndex].key}` : undefined}
						placeholder="Where will you share it?"
						autocomplete="off"
						disabled={adding}
						{onkeydown}
						oninput={() => ((activeIndex = 0), (addError = null))}
					/>
				</div>
				<div class="menu" transition:fly={{ y: -4, duration: 140 }}>
					<div id="source-list" role="listbox" aria-label="Gets a short link">
						{#if options.length}
							<p class="group t-caption muted">Gets a short link</p>
						{/if}
						{#each options as o, i (o.key)}
							<button
								type="button"
								role="option"
								id="opt-{o.key}"
								class="option"
								class:active={i === activeIndex}
								aria-selected={i === activeIndex}
								tabindex="-1"
								onclick={() => add(o.name)}
								onpointermove={() => (activeIndex = i)}
							>
								{#if o.preset}
									<Icon icon={o.preset.icon} svg={o.preset.iconSvg} size={16} />
									<span class="name">{o.name}</span>
								{:else}
									<Plus size={16} />
									<span class="name">Add "{o.name}"</span>
								{/if}
							</button>
						{/each}
					</div>
					{#if appMatches.length}
						<p class="group t-caption muted">Already uses the main link</p>
						<ul class="known">
							{#each appMatches as a (a.id)}
								<li class="option dim">
									<Icon icon={a.icon} svg={a.iconSvg} size={16} />
									<span class="name">{a.name}</span>
									<Check size={16} />
								</li>
							{/each}
						</ul>
					{/if}
					{#if !options.length && !appMatches.length}
						<p class="none t-small muted">Type a name to make a short link.</p>
					{/if}
				</div>
			{:else}
				<button type="button" class="add" bind:this={addButton} onclick={openPicker}>
					<Plus size={16} /> Add short link
				</button>
			{/if}
		</div>
		{#if addError}<p class="error t-caption" role="alert">{addError}</p>{/if}

		{#if links.length}
			<ul class="list">
				{#each links as l (l.id)}
					<li class="row" animate:flip={{ duration: 200 }} in:fade={{ duration: 180 }}>
						<span class="row-icon">
							{#if l.iconSvg}<Icon icon={l.icon} svg={l.iconSvg} size={20} />{:else}<LinkIcon size={20} />{/if}
						</span>
						<span class="row-name">{l.name}</span>
						{#if fresh.includes(l.id)}<span class="badge">New</span>{/if}
						<span class="slug">/{l.slug}</span>
						<span class="visits">{l.visits ? countText(l.visits, 'visit', 'visits') : 'No visits yet'}</span>
						<div class="row-actions">
							<Tooltip text="Copy link">
								<Button
									size="sm"
									variant="ghost"
									iconOnly
									aria-label="Copy {host}/{l.slug}"
									onclick={() => copy(`${origin}/${l.slug}`)}
								>
									<Copy size={16} />
								</Button>
							</Tooltip>
							<Tooltip text="QR code">
								<Button
									size="sm"
									variant="ghost"
									iconOnly
									aria-label="QR code for {host}/{l.slug}"
									onclick={() =>
										(qr = { url: `${origin}/${l.slug}`, label: `${host}/${l.slug}`, file: `qr-${l.slug}.png` })}
								>
									<QrCode size={16} />
								</Button>
							</Tooltip>
							<Tooltip text="Delete">
								<Button
									size="sm"
									variant="ghost"
									iconOnly
									class="trash"
									aria-label="Delete {host}/{l.slug}"
									onclick={() => (removing = l)}
								>
									<Trash size={16} />
								</Button>
							</Tooltip>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</Modal>

{#if qr}
	<QrModal url={qr.url} label={qr.label} file={qr.file} onclose={() => (qr = null)} />
{/if}

{#if removing}
	<Modal
		title="Delete the /{removing.slug} link?"
		description="People who open {host}/{removing.slug} will see a page not found. Its visits stay in Top sources."
		width={420}
		onclose={() => (removing = null)}
	>
		{#snippet footer()}
			<Button onclick={() => (removing = null)}>Cancel</Button>
			<Button variant="danger" loading={busy} onclick={remove}>{#if !busy}<Trash size={16} />{/if} Delete link</Button>
		{/snippet}
	</Modal>
{/if}

<style>
	.section {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.section + .section {
		margin-top: 8px;
	}
	.section-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	.desc {
		margin-top: -4px;
	}
	.main {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 12px 12px 12px 16px;
		border-radius: 10px;
		border: 1px solid var(--border-default);
	}
	.main-icon,
	.row-icon {
		display: inline-flex;
		flex: none;
		color: var(--text-primary);
	}
	.main-text {
		display: flex;
		flex: 1;
		min-width: 0;
		flex-direction: column;
		gap: 4px;
	}
	.main-host {
		font-size: 14px;
		font-weight: 500;
	}
	.apps {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.apps > span {
		display: inline-flex;
	}
	.actions,
	.row-actions {
		display: flex;
		align-items: center;
		gap: 2px;
		flex: none;
	}
	.actions :global(.btn),
	.row-actions :global(.btn) {
		color: var(--text-secondary);
	}
	.picker {
		position: relative;
	}
	.add,
	.search {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 44px;
		padding: 0 14px;
		border-radius: 8px;
		font-size: 13px;
		color: var(--text-primary);
	}
	.add {
		border: 1px dashed var(--border-strong);
		transition:
			background-color 0.15s ease,
			border-color 0.15s ease;
	}
	.add:hover {
		background: var(--bg-subtle);
	}
	.search {
		border: 1px solid var(--accent);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent);
		background: var(--bg-surface);
	}
	.search input {
		flex: 1;
		min-width: 0;
		height: 100%;
		border: 0;
		outline: none;
		background: transparent;
		font-size: 13px;
		color: var(--text-primary);
	}
	.search input::placeholder {
		color: var(--text-muted);
	}
	.menu {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 10;
		max-height: 320px;
		overflow-y: auto;
		padding: 6px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
	}
	.group {
		padding: 8px 10px 4px;
	}
	.known {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.option {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 36px;
		padding: 0 10px;
		border-radius: 6px;
		font-size: 13px;
		text-align: left;
		color: var(--text-primary);
	}
	.option .name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.option.active {
		background: var(--bg-subtle);
	}
	.option.dim {
		color: var(--text-secondary);
	}
	.none {
		padding: 10px;
	}
	.error {
		color: var(--danger-text);
	}
	.list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 48px;
		padding: 4px 12px;
		border-radius: 8px;
		transition: background-color 0.15s ease;
	}
	.row-name {
		font-size: 13px;
		white-space: nowrap;
	}
	.badge {
		margin-left: -4px;
		padding: 0 6px;
		border-radius: 4px;
		border: 1px solid var(--accent);
		background: color-mix(in srgb, var(--accent) 10%, transparent);
		color: var(--accent-strong);
		font-size: 11px;
		font-weight: 500;
		line-height: 16px;
	}
	.slug {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 12px;
		color: var(--text-muted);
	}
	.visits {
		flex: none;
		font-size: 12px;
		color: var(--text-secondary);
		font-variant-numeric: tabular-nums;
	}
	.row-actions {
		display: none;
	}
	.row-actions :global(.trash:hover) {
		color: var(--danger-text);
	}
	.row:hover,
	.row:focus-within {
		background: var(--bg-subtle);
	}
	.row:hover .row-actions,
	.row:focus-within .row-actions {
		display: flex;
	}
	.row:hover .visits,
	.row:focus-within .visits {
		display: none;
	}
	@media (hover: none) {
		.row-actions {
			display: flex;
		}
		.visits {
			display: none;
		}
	}
</style>
