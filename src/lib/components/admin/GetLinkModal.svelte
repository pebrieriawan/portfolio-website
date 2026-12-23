<script lang="ts">
	import { slide, fade } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import { tick, untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import Search from '#lib/components/icons/Search.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import Copy from '#lib/components/icons/Copy.svelte';
	import QrCode from '#lib/components/icons/QrCode.svelte';
	import Download from '#lib/components/icons/Download.svelte';
	import { copyText } from '#lib/copy.ts';
	import X from '#lib/components/icons/X.svelte';
	import LinkIcon from '#lib/components/icons/Link.svelte';
	import Spinner from '#lib/components/ui/Spinner.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';
	import Icon from '#lib/components/Icon.svelte';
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

	// "Add a place" opens a search field inside the list; picking a place adds its link right away.
	let searching = $state(false);
	let q = $state('');
	let activeIndex = $state(0);
	let adding = $state(false);
	let addError = $state<string | null>(null);
	let input = $state<HTMLInputElement>();

	const takenSlugs = $derived(new Set(links.map((l) => l.slug)));
	const query = $derived(q.trim().toLowerCase());
	const freePresets = $derived(
		presets.filter((p) => !takenSlugs.has(p.slug) && (p.name.toLowerCase().includes(query) || p.slug.startsWith(query)))
	);
	// A place that already has a short link, so the search can say so instead of showing nothing.
	const existing = $derived(
		query ? links.find((l) => l.name.toLowerCase() === query || l.slug === query) : undefined
	);
	// Apps the main link already recognises don't need a short link.
	const app = $derived(query ? apps.find((a) => a.name.toLowerCase() === query) : undefined);
	const custom = $derived(
		query && !app && !existing && !presets.some((p) => p.name.toLowerCase() === query)
			? q.trim()
			: null
	);
	type Option = { key: string; name: string; preset?: Preset };
	const options = $derived<Option[]>([
		...freePresets.map((p) => ({ key: `p-${p.slug}`, name: p.name, preset: p })),
		...(custom ? [{ key: 'custom', name: custom }] : [])
	]);
	$effect(() => {
		if (activeIndex >= options.length) activeIndex = 0;
	});

	function openSearch() {
		searching = true;
		q = '';
		activeIndex = 0;
		addError = null;
		setTimeout(() => input?.focus(), 0);
	}
	function closeSearch() {
		searching = false;
		q = '';
		addError = null;
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			closeSearch();
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
			if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && q) return;
			e.preventDefault();
			const n = options.length;
			if (n) activeIndex = (activeIndex + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : n - 1)) % n;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			// The main link already works for this one.
			if (app) return;
			const o = options[activeIndex];
			if (o) add(o.name);
			else if (q.trim()) add(q.trim());
		}
	}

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
		closeSearch();
		// The page data is read again, so the link stays when the window is opened again.
		await invalidateAll();
	}

	// After a copy, its icon turns into a check for a moment.
	let copied = $state<string | null>(null);
	let copyTimer: ReturnType<typeof setTimeout>;
	async function copy(key: string, text: string) {
		try {
			await copyText(text);
			copied = key;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = null), 1600);
		} catch {
			toast('Could not copy. Select the link and copy it yourself.', 'error');
		}
	}

	// The QR code and the delete question open inside the row, one at a time.
	let qrFor = $state<string | null>(null);
	let qrSrc = $state<string | null>(null);
	async function toggleQr(key: string, url: string) {
		if (qrFor === key) {
			qrFor = null;
			return;
		}
		removing = null;
		qrFor = key;
		qrSrc = null;
		try {
			const QR = await import('qrcode');
			const src = await QR.toDataURL(url, {
				width: 640,
				margin: 2,
				errorCorrectionLevel: 'M',
				color: { dark: '#18181b', light: '#ffffff' }
			});
			if (qrFor === key) qrSrc = src;
		} catch {
			qrFor = null;
			toast('Could not make the QR code. Try again.', 'error');
		}
	}

	let removing = $state<number | null>(null);
	let list = $state<HTMLElement>();
	/** After the question closes, focus goes back to a button in the list instead of getting lost. */
	function keepRemoving(id: number) {
		removing = null;
		tick().then(() => list?.querySelector<HTMLElement>(`[data-delete="${id}"]`)?.focus());
	}
	let busy = $state(false);
	async function remove(link: Short) {
		busy = true;
		const res = await api(`/admin/api/tracking/${link.id}`, 'DELETE');
		busy = false;
		if (!res.ok) return toast(res.message, 'error');
		links = links.filter((l) => l.id !== link.id);
		removing = null;
		toast('Short link deleted');
		tick().then(() => list?.querySelector<HTMLElement>('[data-delete]')?.focus());
		// Without this the old page data brings the link back when the window opens again.
		await invalidateAll();
	}

	const fmt = (n: number) => n.toLocaleString('en-US');
</script>

{#snippet qrPanel(label: string, file: string)}
	<div class="qr" transition:slide={{ duration: 180 }}>
		<div class="qr-img">
			{#if qrSrc}<img src={qrSrc} alt="QR code for {label}" width="120" height="120" />{:else}<Spinner />{/if}
		</div>
		<div class="qr-text">
			<span class="qr-label">{label}</span>
			<span class="scan muted">Scan it to open the link.</span>
			<Button href={qrSrc ?? undefined} download={file} aria-disabled={!qrSrc}>
				<Download size={16} /> Download QR
			</Button>
		</div>
	</div>
{/snippet}

<Modal title="Get link" width={580} bar tight {onclose}>
	<section class="section">
		<h3>Main link</h3>
		<p class="muted desc">For apps and sites that show where visitors come from.</p>
		<div class="box">
			<div class="main">
				<span class="main-icon"><LinkIcon size={20} /></span>
				<div class="main-text">
					<span class="main-host" class:long={host.length > 14} title={host}>{host}</span>
					<span class="apps">
						{#each apps as a (a.id)}
							<span title={a.name}><Icon icon={a.icon} svg={a.iconSvg} size={16} alt={a.name} /></span>
						{/each}
						<span class="others t-caption muted">and others</span>
					</span>
				</div>
				<div class="main-actions">
					<Tooltip text="QR code">
						<button
							type="button"
							class="icon-btn"
							aria-label="QR code for {host}"
							aria-expanded={qrFor === 'main'}
							onclick={() => toggleQr('main', origin)}
						>
							<QrCode size={16} strokeWidth={1.6} />
						</button>
					</Tooltip>
					<button type="button" class="copy-main" onclick={() => copy('main', origin)}>
						{#if copied === 'main'}<Check size={16} />{:else}<Copy size={16} strokeWidth={1.6} />{/if} Copy
					</button>
				</div>
			</div>
			{#if qrFor === 'main'}
				{@render qrPanel(host, 'qr-main-link.png')}
			{/if}
		</div>
	</section>

	<section class="section">
		<h3>Short links</h3>
		<p class="muted desc">For places that hide where visitors come from.</p>
		<div class="box list">
			{#if searching}
				<div class="search">
					{#if adding}<Spinner size={20} />{:else}<Search size={20} />{/if}
					<input
						bind:this={input}
						bind:value={q}
						role="combobox"
						aria-label="Search or type a place"
						aria-expanded="true"
						aria-controls="place-list"
						aria-autocomplete="list"
						aria-activedescendant={options[activeIndex] ? `place-${options[activeIndex].key}` : undefined}
						placeholder="Search or type a place"
						autocomplete="off"
						readonly={adding}
						{onkeydown}
						oninput={() => ((activeIndex = 0), (addError = null))}
					/>
					<button type="button" class="icon-btn" aria-label="Close" onclick={closeSearch}><X size={16} strokeWidth={1.6} /></button>
				</div>
				<div class="places" id="place-list" role="listbox" aria-label="Places">
					{#if addError}
						<p class="error t-small" role="alert">{addError}</p>
					{:else if app}
						<p class="t-small muted">{app.name} already works with the main link.</p>
					{:else if existing && !options.length}
						<p class="t-small muted">You already have a link for {existing.name}.</p>
					{:else}
						{#each options as o, i (o.key)}
							<button
								type="button"
								role="option"
								id="place-{o.key}"
								class="chip"
								class:active={i === activeIndex}
								aria-selected={i === activeIndex}
								tabindex="-1"
								onclick={() => add(o.name)}
							>
								{#if o.preset}
									<Icon icon={o.preset.icon} svg={o.preset.iconSvg} size={16} />{o.name}
								{:else}
									<Plus size={16} strokeWidth={1.6} />Add "{o.name}"
								{/if}
							</button>
						{:else}
							<p class="t-small muted">Type a name to make a short link.</p>
						{/each}
					{/if}
				</div>
			{:else}
				<button type="button" class="add" class:open={!links.length} onclick={openSearch}>
					<Plus size={20} /> Add a place
				</button>
				{#if !links.length}
					<!-- With no short links yet, every place shows right away. -->
					<div class="places first">
						{#each presets as p (p.slug)}
							<button type="button" class="chip" onclick={() => add(p.name)} disabled={adding}>
								<Icon icon={p.icon} svg={p.iconSvg} size={16} />{p.name}
							</button>
						{/each}
					</div>
				{/if}
			{/if}

			{#if links.length}
				<ul class="rows" bind:this={list}>
					{#each links as l (l.id)}
						{@const url = `${origin}/${l.slug}`}
						<li animate:flip={{ duration: 200 }} in:fade={{ duration: 180 }}>
							{#if removing === l.id}
								<!-- svelte-ignore a11y_no_static_element_interactions -->
								<div
									class="confirm"
									transition:fade={{ duration: 120 }}
									onkeydown={(e) => e.key === 'Escape' && (e.stopPropagation(), keepRemoving(l.id))}
									{@attach (node) => node.querySelector<HTMLElement>('[data-keep]')?.focus()}
								>
									<span class="ask">Delete <b>/{l.slug}?</b> <span class="wide">It will stop working.</span></span>
									<div class="confirm-actions">
										<Button size="sm" data-keep onclick={() => keepRemoving(l.id)}>Cancel</Button>
										<Button size="sm" variant="danger" loading={busy} onclick={() => remove(l)}>Delete</Button>
									</div>
								</div>
							{:else}
								<div class="row">
									<span class="row-icon"><Icon icon={l.icon} svg={l.iconSvg} size={20} /></span>
									<div class="row-text">
										<span class="row-title">
											<span class="row-name">{l.name}</span>
											<span class="slug">/{l.slug}</span>
											{#if fresh.includes(l.id)}<span class="new">New</span>{/if}
										</span>
										<span class="visits"><b>{fmt(l.visits)}</b> {l.visits === 1 ? 'visit' : 'visits'}</span>
									</div>
									<div class="row-actions">
										<Tooltip text="Copy link">
											<button type="button" class="icon-btn" aria-label="Copy {host}/{l.slug}" onclick={() => copy(`l${l.id}`, url)}>
												{#if copied === `l${l.id}`}<Check size={16} />{:else}<Copy size={16} strokeWidth={1.6} />{/if}
											</button>
										</Tooltip>
										<Tooltip text="QR code">
											<button
												type="button"
												class="icon-btn"
												aria-label="QR code for {host}/{l.slug}"
												aria-expanded={qrFor === `l${l.id}`}
												onclick={() => toggleQr(`l${l.id}`, url)}
											>
												<QrCode size={16} strokeWidth={1.6} />
											</button>
										</Tooltip>
										<Tooltip text="Delete">
											<button
												type="button"
												class="icon-btn"
												aria-label="Delete {host}/{l.slug}"
												data-delete={l.id}
												onclick={() => ((removing = l.id), qrFor === `l${l.id}` && (qrFor = null))}
											>
												<Trash size={16} strokeWidth={1.6} />
											</button>
										</Tooltip>
									</div>
								</div>
								{#if qrFor === `l${l.id}`}
									{@render qrPanel(`${host}/${l.slug}`, `qr-${l.slug}.png`)}
								{/if}
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
</Modal>

<style>
	.section + .section {
		margin-top: 24px;
	}
	.section h3 {
		margin: 0;
		font-size: 14px;
		font-weight: 500;
		line-height: 22px;
	}
	.desc {
		margin: 2px 0 10px;
		font-size: 12px;
		line-height: 19px;
	}
	.box {
		border: 1px solid var(--border-default);
		border-radius: 10px;
		overflow: hidden;
	}
	.main {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px 14px 14px 16px;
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
		flex-direction: column;
		gap: 5px;
		min-width: 0;
	}
	.main-host {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 14px;
		font-weight: 500;
		line-height: 22px;
	}
	.apps {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.apps > span:not(.others) {
		display: inline-flex;
	}
	.main-actions {
		display: flex;
		align-items: center;
		gap: 12px;
		flex: none;
	}
	.icon-btn {
		display: inline-grid;
		place-items: center;
		width: 32px;
		height: 32px;
		flex: none;
		border-radius: 8px;
		color: var(--text-secondary);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.icon-btn:hover,
	.icon-btn[aria-expanded='true'] {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.copy-main {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 36px;
		padding: 0 20px;
		flex: none;
		border-radius: 8px;
		background: var(--bg-inverse);
		color: var(--text-inverse);
		font-size: 14px;
		font-weight: 500;
		transition: opacity 0.15s ease;
	}
	.copy-main:hover {
		opacity: 0.88;
	}
	.qr {
		display: flex;
		align-items: center;
		gap: 20px;
		padding: 16px;
		border-top: 1px solid var(--border-default);
		background: var(--bg-subtle);
	}
	.qr-img {
		display: grid;
		place-items: center;
		width: 120px;
		height: 120px;
		flex: none;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: #fff;
		overflow: hidden;
	}
	.qr-img img {
		display: block;
		width: 112px;
		height: 112px;
		image-rendering: pixelated;
	}
	.qr-text {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
		min-width: 0;
	}
	.qr-text :global(.btn) {
		margin-top: 10px;
	}
	.qr-text :global(.secondary) {
		background: var(--bg-surface);
	}
	.scan {
		font-size: 12px;
		line-height: 19px;
	}
	.qr-label {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 14px;
		font-weight: 500;
	}
	.add {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		height: 48px;
		padding: 0 16px;
		background: var(--bg-subtle);
		font-size: 14px;
		font-weight: 500;
		text-align: left;
		transition: background-color 0.15s ease;
	}
	.add:hover {
		background: color-mix(in srgb, var(--bg-subtle) 60%, var(--border-default));
	}
	.add.open:hover {
		background: var(--bg-subtle);
	}
	.search {
		display: flex;
		align-items: center;
		gap: 12px;
		height: 48px;
		padding: 0 14px 0 16px;
		border-bottom: 2px solid var(--accent);
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.search > :global(svg) {
		flex: none;
		color: var(--text-muted);
	}
	.search input {
		flex: 1;
		min-width: 0;
		height: 100%;
		border: 0;
		outline: none;
		background: transparent;
		font-size: 14px;
		color: var(--text-primary);
	}
	.search input::placeholder {
		color: var(--text-muted);
	}
	.places {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 12px 16px;
		background: var(--bg-subtle);
		border-bottom: 1px solid var(--border-default);
	}
	.places.first {
		padding-top: 0;
	}
	.places p {
		margin: 0;
		padding: 6px 2px;
	}
	.list > .places:last-child {
		border-bottom: 0;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 34px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 14px;
		transition: border-color 0.15s ease;
	}
	.chip:hover,
	.chip.active {
		border-color: var(--border-strong);
	}
	.error {
		color: var(--danger-text);
	}
	.rows {
		max-height: calc(7 * 53px);
		overflow-y: auto;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.add + .rows,
	.places + .rows {
		border-top: 1px solid var(--border-default);
	}
	.rows li + li {
		border-top: 1px solid var(--border-default);
	}
	.row {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
		padding: 5px 10px 5px 16px;
	}
	.row-text {
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-width: 0;
	}
	.row-title {
		display: flex;
		align-items: center;
		gap: 12px;
		max-width: 100%;
		min-width: 0;
	}
	.row-name {
		flex: 0 1 auto;
		max-width: 75%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 14px;
		line-height: 22px;
	}
	.slug {
		/* Gives way before the name does. */
		flex: 0 1000 auto;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 12px;
		color: var(--text-muted);
	}
	.new {
		flex: none;
		padding: 0 6px;
		border: 1px solid var(--accent);
		border-radius: 4px;
		background: var(--accent-subtle);
		color: var(--accent-strong);
		font-size: 11px;
		font-weight: 500;
		line-height: 16px;
	}
	.visits {
		flex: none;
		font-size: 12px;
		color: var(--text-muted);
		white-space: nowrap;
	}
	.visits b {
		font-size: 14px;
		font-weight: 500;
		color: var(--text-primary);
	}
	.row-actions {
		display: flex;
		align-items: center;
		flex: none;
	}
	.confirm {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		min-height: 52px;
		padding: 5px 12px 5px 16px;
		background: var(--danger-bg);
	}
	.ask {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 14px;
	}
	.ask b {
		font-weight: 500;
	}
	.confirm :global(.btn) {
		padding: 0 12px;
	}
	.confirm :global(.secondary) {
		background: var(--bg-surface);
	}
	.confirm-actions {
		display: flex;
		gap: 6px;
		flex: none;
	}
	@media (max-width: 760px) {
		/* The app logos wrap onto two rows, next to QR and Copy. */
		.others,
		.wide {
			display: none;
		}
		.apps {
			max-width: 106px;
		}
		/* The address may run into the space beside the QR button; a longer one gets a bit smaller. */
		.main-host {
			width: max-content;
			max-width: 126px;
		}
		.main-host.long {
			font-size: 13px;
		}
		.main-text {
			overflow: visible;
		}
		/* Name, address and visits on a line each, so every row is as tall as the next. */
		.row,
		.confirm {
			min-height: 78px;
		}
		.row-text {
			flex-direction: column;
			align-items: flex-start;
			gap: 0;
		}
		.row-title {
			display: grid;
			grid-template-columns: minmax(0, auto) max-content minmax(0, 1fr);
			gap: 0;
			width: 100%;
		}
		.new {
			margin-left: 8px;
		}
		.row-name {
			max-width: none;
		}
		.slug {
			grid-area: 2 / 1 / auto / -1;
			/* Fills the line without making the name's column wider. */
			width: 0;
			min-width: 100%;
			line-height: 18px;
		}
		.visits {
			max-width: 100%;
			overflow: hidden;
			text-overflow: ellipsis;
			line-height: 20px;
		}
	}
</style>
