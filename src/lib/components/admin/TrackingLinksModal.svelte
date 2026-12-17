<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade, fly, slide } from 'svelte/transition';
	import { untrack } from 'svelte';
	import ChevronDown from '#lib/components/icons/ChevronDown.svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import LinkIcon from '#lib/components/icons/Link.svelte';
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

	// The picker: an app (main link), a suggested short link, or a name they type.
	type Choice = { kind: 'app'; app: App } | { kind: 'short'; name: string; icon: string; svg: string | null };
	let choice = $state<Choice | null>(null);
	let open = $state(false);
	let q = $state('');
	let activeIndex = $state(0);
	let adding = $state(false);
	let addError = $state<string | null>(null);
	let input = $state<HTMLInputElement>();
	let field = $state<HTMLDivElement>();

	const linkIcon = { name: 'link', svg: null };
	const taken = $derived(new Set(links.map((l) => l.name.toLowerCase())));
	const query = $derived(q.trim().toLowerCase());
	const appMatches = $derived(apps.filter((a) => a.name.toLowerCase().includes(query)));
	const presetMatches = $derived(presets.filter((p) => p.name.toLowerCase().includes(query)));
	const exact = $derived(
		!query ||
			apps.some((a) => a.name.toLowerCase() === query) ||
			presets.some((p) => p.name.toLowerCase() === query) ||
			taken.has(query)
	);

	type Option =
		| { key: string; kind: 'app'; app: App }
		| { key: string; kind: 'preset'; preset: Preset; added: boolean }
		| { key: string; kind: 'custom'; name: string };
	const options = $derived<Option[]>([
		...appMatches.map((app) => ({ key: `a-${app.id}`, kind: 'app' as const, app })),
		...presetMatches.map((preset) => ({
			key: `p-${preset.slug}`,
			kind: 'preset' as const,
			preset,
			added: taken.has(preset.name.toLowerCase())
		})),
		...(exact ? [] : [{ key: 'custom', kind: 'custom' as const, name: q.trim() }])
	]);
	const selectable = $derived(options.filter((o) => !(o.kind === 'preset' && o.added)));

	const countText = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
	const visitsText = (n: number) => (n ? countText(n, 'visit', 'visits') : 'No visits yet');

	function openPicker() {
		open = true;
		q = '';
		activeIndex = 0;
		setTimeout(() => input?.focus(), 0);
	}

	function closePicker() {
		open = false;
		q = '';
	}

	function pick(o: Option) {
		if (o.kind === 'preset' && o.added) return;
		addError = null;
		if (o.kind === 'app') choice = { kind: 'app', app: o.app };
		else if (o.kind === 'preset') choice = { kind: 'short', name: o.preset.name, icon: o.preset.icon, svg: o.preset.iconSvg };
		else choice = { kind: 'short', name: o.name, icon: linkIcon.name, svg: linkIcon.svg };
		closePicker();
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			closePicker();
			return;
		}
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const n = selectable.length;
			if (n) activeIndex = (activeIndex + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const o = selectable[activeIndex];
			if (o) pick(o);
		}
	}

	$effect(() => {
		// Keep the highlighted option in range as the list filters.
		if (activeIndex >= selectable.length) activeIndex = 0;
	});

	$effect(() => {
		if (!open) return;
		const away = (e: PointerEvent) => {
			if (field && !field.contains(e.target as Node)) closePicker();
		};
		document.addEventListener('pointerdown', away);
		return () => document.removeEventListener('pointerdown', away);
	});

	async function add() {
		if (choice?.kind !== 'short') return;
		adding = true;
		addError = null;
		const res = await api<Short>('/admin/api/tracking', 'POST', { name: choice.name });
		adding = false;
		if (!res.ok) {
			addError = res.message;
			return;
		}
		links = [res.data, ...links];
		fresh = [...fresh, res.data.id];
		choice = null;
		toast('Short link added');
	}

	async function copy(text: string, done = 'Link copied') {
		try {
			await navigator.clipboard.writeText(text);
			toast(done);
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
	description="Share these links so you can see where your visitors come from."
	width={680}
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
				<span class="apps t-caption muted">
					Use it on
					{#each apps as a (a.id)}
						<span title={a.name}><Icon icon={a.icon} svg={a.iconSvg} size={16} alt={a.name} /></span>
					{/each}
					and other sites
				</span>
			</div>
			<div class="actions">
				<Button size="sm" variant="ghost" onclick={() => copy(origin)}>Copy</Button>
				<Button size="sm" variant="ghost" onclick={() => (qr = { url: origin, label: host, file: 'qr-main-link.png' })}>
					QR code
				</Button>
			</div>
		</div>
	</section>

	<section class="section">
		<div class="section-head">
			<h3 class="t-small-medium">Short links</h3>
			<span class="t-caption muted">{countText(links.length, 'link', 'links')}</span>
		</div>
		<p class="t-caption muted desc">For WhatsApp, your CV and job sites, which hide where visitors come from.</p>

		<div class="new">
			<span class="label" id="new-label">New short link</span>
			<div class="new-row">
				<div class="field" bind:this={field}>
					{#if open}
						<div class="control open">
							<Search size={16} />
							<input
								bind:this={input}
								bind:value={q}
								role="combobox"
								aria-expanded="true"
								aria-controls="source-list"
								aria-labelledby="new-label"
								aria-autocomplete="list"
								aria-activedescendant={selectable[activeIndex] ? `opt-${selectable[activeIndex].key}` : undefined}
								placeholder="Search or type a name"
								autocomplete="off"
								{onkeydown}
								oninput={() => (activeIndex = 0)}
							/>
							<button type="button" class="chev up" aria-label="Close the list" onclick={closePicker}>
								<ChevronDown size={16} />
							</button>
						</div>
						<div class="menu" id="source-list" role="listbox" aria-labelledby="new-label" transition:fly={{ y: -4, duration: 140 }}>
							{#if appMatches.length}
								<p class="group t-caption muted">Detected automatically</p>
							{/if}
							{#each options as o (o.key)}
								{#if o.kind === 'preset' && o === options.find((x) => x.kind === 'preset')}
									<p class="group t-caption muted">Needs a short link</p>
								{/if}
								{@const active = selectable[activeIndex]?.key === o.key}
								{#if o.kind === 'app'}
									<button
										type="button"
										role="option"
										id="opt-{o.key}"
										class="option dim"
										class:active
										aria-selected={active}
										onclick={() => pick(o)}
										onpointermove={() => (activeIndex = selectable.indexOf(o))}
									>
										<Icon icon={o.app.icon} svg={o.app.iconSvg} size={16} />
										<span class="name">{o.app.name}</span>
										<span class="t-caption muted">Main link</span>
									</button>
								{:else if o.kind === 'preset'}
									<button
										type="button"
										role="option"
										id="opt-{o.key}"
										class="option"
										class:dim={o.added}
										class:active
										aria-selected={active}
										aria-disabled={o.added}
										onclick={() => pick(o)}
										onpointermove={() => !o.added && (activeIndex = selectable.indexOf(o))}
									>
										<Icon icon={o.preset.icon} svg={o.preset.iconSvg} size={16} />
										<span class="name">{o.preset.name}</span>
										{#if o.added}<span class="added t-caption"><Check size={14} /> Added</span>{/if}
									</button>
								{:else}
									<button
										type="button"
										role="option"
										id="opt-{o.key}"
										class="option"
										class:active
										aria-selected={active}
										onclick={() => pick(o)}
										onpointermove={() => (activeIndex = selectable.indexOf(o))}
									>
										<LinkIcon size={16} />
										<span class="name">{o.name}</span>
										<span class="t-caption muted">New short link</span>
									</button>
								{/if}
							{:else}
								<p class="none t-small muted">Type a name to make a short link.</p>
							{/each}
						</div>
					{:else}
						<button
							type="button"
							class="control"
							aria-haspopup="listbox"
							aria-expanded="false"
							aria-labelledby="new-label"
							onclick={openPicker}
						>
							{#if choice?.kind === 'app'}
								<Icon icon={choice.app.icon} svg={choice.app.iconSvg} size={16} />
								<span class="value">{choice.app.name}</span>
							{:else if choice}
								{#if choice.svg}
									<Icon icon={choice.icon} svg={choice.svg} size={16} />
								{:else}
									<LinkIcon size={16} />
								{/if}
								<span class="value">{choice.name}</span>
							{:else}
								<LinkIcon size={16} />
								<span class="placeholder">Choose where you will share it</span>
							{/if}
							<span class="chev"><ChevronDown size={16} /></span>
						</button>
					{/if}
				</div>
				<Button variant="primary" loading={adding} disabled={choice?.kind !== 'short'} onclick={add}>
					{#if !adding}<Plus size={16} />{/if} Add link
				</Button>
			</div>
			{#if addError}<p class="error t-caption" role="alert">{addError}</p>{/if}
		</div>

		{#if choice?.kind === 'app'}
			<div class="note" transition:slide={{ duration: 180 }}>
				<Check size={16} />
				<p class="t-caption">
					{choice.app.name} is detected automatically. Share {host}, no new link needed.
				</p>
				<Button size="sm" variant="ghost" onclick={() => copy(origin, 'Main link copied')}>Copy main link</Button>
			</div>
		{/if}

		{#if links.length}
			<ul class="list">
				{#each links as l (l.id)}
					<li class="row" animate:flip={{ duration: 200 }} in:fade={{ duration: 180 }}>
						<span class="row-icon">
							{#if l.iconSvg}<Icon icon={l.icon} svg={l.iconSvg} size={20} />{:else}<LinkIcon size={20} />{/if}
						</span>
						<div class="row-text">
							<span class="row-name">
								{l.name}
								{#if fresh.includes(l.id)}<span class="badge">New</span>{/if}
							</span>
							<span class="t-caption muted">{host}/{l.slug}</span>
						</div>
						<span class="visits t-caption muted">{visitsText(l.visits)}</span>
						<div class="row-actions">
							<Button size="sm" variant="ghost" onclick={() => copy(`${origin}/${l.slug}`)}>Copy</Button>
							<Button
								size="sm"
								variant="ghost"
								onclick={() => (qr = { url: `${origin}/${l.slug}`, label: `${host}/${l.slug}`, file: `qr-${l.slug}.png` })}
							>
								QR code
							</Button>
							<Tooltip text="Delete">
								<Button size="sm" variant="ghost" iconOnly class="trash" aria-label="Delete {l.name}" onclick={() => (removing = l)}>
									<Trash size={16} />
								</Button>
							</Tooltip>
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="empty t-small muted">No short links yet. Add one for your CV or WhatsApp.</p>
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
		padding: 14px 16px;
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
		gap: 6px;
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
	.new {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.label {
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
	}
	.new-row {
		display: flex;
		gap: 8px;
	}
	.new-row :global(.btn) {
		height: 40px;
	}
	.field {
		position: relative;
		flex: 1;
		min-width: 0;
	}
	.control {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		color: var(--text-secondary);
		font-size: 13px;
		text-align: left;
		transition: border-color 0.15s ease;
	}
	button.control:hover {
		border-color: var(--border-strong);
	}
	.control.open {
		border-color: var(--accent);
	}
	.control input {
		flex: 1;
		min-width: 0;
		height: 100%;
		border: 0;
		outline: none;
		background: transparent;
		font-size: 13px;
		color: var(--text-primary);
	}
	.control input::placeholder,
	.placeholder {
		color: var(--text-muted);
	}
	.value {
		color: var(--text-primary);
	}
	.chev {
		display: inline-flex;
		margin-left: auto;
		color: var(--text-muted);
	}
	.chev.up {
		transform: rotate(180deg);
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
	.option.dim .name {
		color: var(--text-secondary);
	}
	.option.active {
		background: var(--bg-subtle);
	}
	.option[aria-disabled='true'] {
		cursor: default;
	}
	.added {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		color: var(--text-secondary);
	}
	.none {
		padding: 10px;
	}
	.error {
		color: var(--danger-text);
	}
	.note {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 12px;
		border-radius: 8px;
		background: var(--bg-subtle);
	}
	.note p {
		flex: 1;
		color: var(--text-secondary);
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
		min-height: 56px;
		padding: 8px 12px;
		border-radius: 8px;
		transition: background-color 0.15s ease;
	}
	.row-text {
		display: flex;
		flex: 1;
		min-width: 0;
		flex-direction: column;
		gap: 2px;
	}
	.row-name {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		font-weight: 500;
	}
	.badge {
		padding: 0 6px;
		border-radius: 4px;
		border: 1px solid var(--accent);
		color: var(--accent-strong);
		font-size: 11px;
		font-weight: 500;
		line-height: 16px;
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
	.empty {
		padding: 8px 0;
	}
	@media (hover: none) {
		.row-actions {
			display: flex;
		}
		.visits {
			display: none;
		}
	}
	@media (max-width: 560px) {
		.main {
			flex-wrap: wrap;
		}
		.new-row {
			flex-direction: column;
		}
	}
</style>
