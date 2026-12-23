<script lang="ts">
	import { fly } from 'svelte/transition';
	import { untrack } from 'svelte';
	import ChevronDown from '#lib/components/icons/ChevronDown.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import { api } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { isPlatformLogo, linkError, type Platform } from '#lib/platforms.ts';

	type P = Platform & { iconSvg: string | null };
	interface Props {
		platforms: P[];
		/** The link being edited. Leave out to add a new one. */
		link?: { platform: string; label: string; url: string; icon: string; iconSvg: string | null };
		/** Logos offered for a Custom link before you type. */
		customIcons: { ref: string; label: string; svg: string | null }[];
		/** `icon` is only sent when adding, or when the type changed. */
		onsave: (link: { platform: string; label: string; url: string; icon?: string }) => Promise<string | null>;
		onclose: () => void;
	}
	let { platforms, link, customIcons, onsave, onclose }: Props = $props();

	const list = $derived(platforms.filter((p) => p.id !== 'custom'));
	const custom = $derived(platforms.find((p) => p.id === 'custom')!);

	const start = untrack(() => (link ? (platforms.find((p) => p.id === link.platform) ?? platforms.find((p) => p.id === 'custom')!) : null));
	let platform = $state<P | null>(start);
	let label = $state(untrack(() => link?.label ?? ''));
	let url = $state(untrack(() => link?.url ?? ''));
	// Only Custom link lets you pick its icon; other types use their own logo.
	let icon = $state(untrack(() => link?.icon ?? ''));
	let iconSvg = $state<string | null>(untrack(() => link?.iconSvg ?? null));
	let iconName = $state(untrack(() => nameOf(link?.icon ?? '')));
	// The Icon field works like the Type field: click for the list, type to search SVG Logos.
	let iconOpen = $state(false);
	let iconText = $state(untrack(() => nameOf(link?.icon ?? '')));
	let iconTyped = $state(false);
	let iconActive = $state(0);
	let iconInput = $state<HTMLInputElement>();
	let iconField = $state<HTMLElement>();
	let found = $state<{ ref: string; label: string; svg: string | null }[]>([]);
	let searching = $state(false);
	// Logos of platforms that have their own Type are left out. Before you type, the list
	// shows a few other sites' logos; the plain Link icon is always last.
	const iconOptions = $derived(iconTyped ? found.filter((o) => !isPlatformLogo(o.ref)) : customIcons);
	const iconAll = $derived([...iconOptions, { ref: custom.icon, label: 'Link', svg: custom.iconSvg }]);
	/** "logos:github-icon" -> "Github", "app:link" -> "Link". */
	function nameOf(ref: string) {
		const name = (ref.split(':')[1] ?? '').replace(/-icon$/, '').replace(/-/g, ' ');
		return name.charAt(0).toUpperCase() + name.slice(1);
	}
	let open = $state(false);
	// What's in the Type field. It shows the chosen platform until you type over it.
	let text = $state(untrack(() => start?.name ?? ''));
	let typed = $state(false);
	let activeIndex = $state(0);
	let typeInput = $state<HTMLInputElement>();
	let typeField = $state<HTMLElement>();
	let tried = $state(false);
	let serverError = $state<string | null>(null);
	let saving = $state(false);

	const filtered = $derived(typed ? list.filter((p) => p.name.toLowerCase().includes(text.trim().toLowerCase())) : list);
	// Custom link always stays at the bottom of the list.
	const options = $derived([...filtered, custom]);
	const urlError = $derived(platform && tried ? linkError(url, platform) : null);
	const labelError = $derived(tried && !label.trim() ? 'Add a label.' : null);

	function openList() {
		if (open) return;
		open = true;
		typed = false;
		activeIndex = Math.max(0, options.findIndex((p) => p.id === platform?.id));
	}

	function closeList() {
		open = false;
		typed = false;
		text = platform?.name ?? '';
	}

	// Links typed for other types come back when you choose that type again.
	const typedLinks = new Map<string, string>();

	function choose(p: P) {
		if (p.id !== platform?.id) {
			if (platform) typedLinks.set(platform.id, url);
			const prevLabel = platform?.name;
			platform = p;
			if (!label || label === prevLabel) label = p.id === 'custom' ? '' : p.name;
			url = typedLinks.get(p.id) ?? p.prefix;
			icon = p.icon;
			iconSvg = p.iconSvg;
			iconName = nameOf(p.icon);
			iconText = iconName;
			tried = false;
			serverError = null;
		}
		closeList();
		setTimeout(() => document.getElementById('link-url')?.focus(), 0);
	}

	function onTypeKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			if (!open) return openList();
			const n = options.length;
			activeIndex = (activeIndex + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
		} else if (e.key === 'Enter' && open) {
			e.preventDefault();
			const p = options[activeIndex];
			if (p) choose(p);
		} else if (e.key === 'Escape' && open) {
			e.preventDefault();
			e.stopPropagation();
			closeList();
		}
	}

	$effect(() => {
		if (activeIndex >= options.length) activeIndex = 0;
	});

	$effect(() => {
		if (!open) return;
		const away = (e: PointerEvent) => {
			if (typeField && !typeField.contains(e.target as Node)) closeList();
		};
		document.addEventListener('pointerdown', away);
		return () => document.removeEventListener('pointerdown', away);
	});

	function openIcons() {
		if (iconOpen) return;
		iconOpen = true;
		iconTyped = false;
		iconActive = Math.max(0, iconAll.findIndex((o) => o.ref === icon));
	}

	function closeIcons() {
		iconOpen = false;
		iconTyped = false;
		iconText = iconName;
	}

	function pickIcon(o: { ref: string; label: string; svg: string | null }) {
		icon = o.ref;
		iconSvg = o.svg;
		iconName = o.label;
		closeIcons();
	}

	function onIconKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			if (!iconOpen) return openIcons();
			const n = iconAll.length;
			iconActive = (iconActive + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
		} else if (e.key === 'Enter' && iconOpen) {
			e.preventDefault();
			const o = iconAll[iconActive];
			if (o) pickIcon(o);
		} else if (e.key === 'Escape' && iconOpen) {
			e.preventDefault();
			e.stopPropagation();
			closeIcons();
		}
	}

	let searchTimer: ReturnType<typeof setTimeout>;
	let searchId = 0;
	$effect(() => {
		if (!iconOpen || !iconTyped) return;
		const query = iconText.trim();
		clearTimeout(searchTimer);
		searching = true;
		searchTimer = setTimeout(async () => {
			const id = ++searchId;
			const res = await api<{ results: typeof found }>(`/admin/api/icons?set=logos&limit=40&q=${encodeURIComponent(query)}`, 'GET');
			if (id !== searchId) return;
			if (!res.ok) toast(res.message, 'error');
			found = res.ok ? res.data.results : [];
			searching = false;
		}, 150);
	});

	$effect(() => {
		if (iconActive >= iconAll.length) iconActive = 0;
	});

	$effect(() => {
		if (!iconOpen) return;
		const away = (e: PointerEvent) => {
			if (iconField && !iconField.contains(e.target as Node)) closeIcons();
		};
		document.addEventListener('pointerdown', away);
		return () => document.removeEventListener('pointerdown', away);
	});

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!platform) {
			typeInput?.focus();
			openList();
			return;
		}
		tried = true;
		if (urlError || labelError || label.trim().length > 30) return;
		saving = true;
		const changedType = !link || platform.id !== start?.id;
		const sendIcon = platform.id === 'custom' ? changedType || icon !== link?.icon : changedType;
		serverError = await onsave({
			platform: platform.id,
			label: label.trim(),
			url: url.trim(),
			...(sendIcon ? { icon: platform.id === 'custom' ? icon : platform.icon } : {})
		});
		saving = false;
	}

	/** Stays open while saving, so you see it when something goes wrong. */
	function close() {
		if (!saving) onclose();
	}
</script>

<Modal
	title={link ? 'Edit link' : 'Add link'}
	description={link ? 'Change this button under Find me on.' : 'It will show as a button under Find me on.'}
	onclose={close}
>
	<form id="link-form" class="form" onsubmit={submit} novalidate>
		<div class="field">
			<label class="label" for="link-type">Type</label>
			<div
				class="select-wrap"
				bind:this={typeField}
				onfocusout={(e) => {
					if (open && !typeField?.contains(e.relatedTarget as Node)) closeList();
				}}
			>
				<div class="select" class:open>
					{#if platform && !typed}
						<Icon icon={platform.icon} svg={platform.iconSvg} size={18} />
					{/if}
					<input
						id="link-type"
						bind:this={typeInput}
						bind:value={text}
						role="combobox"
						aria-expanded={open}
						aria-controls="type-list"
						aria-autocomplete="list"
						aria-activedescendant={open && options[activeIndex] ? `type-${options[activeIndex].id}` : undefined}
						placeholder="Choose a platform"
						autocomplete="off"
						spellcheck="false"
						data-autofocus
						onclick={openList}
						oninput={() => {
							typed = true;
							activeIndex = 0;
							open = true;
						}}
						onkeydown={onTypeKeydown}
					/>
					<button
						type="button"
						class="chev-btn"
						tabindex="-1"
						aria-label={open ? 'Close the list' : 'Show all platforms'}
						onclick={() => {
							if (open) closeList();
							else {
								typeInput?.focus();
								openList();
							}
						}}
					>
						<ChevronDown size={16} class="chev" />
					</button>
				</div>
				{#if open}
					<div class="dropdown" id="type-list" role="listbox" aria-label="Platforms" transition:fly={{ y: -4, duration: 140 }}>
						<ul class="options" role="presentation">
							{#each filtered as p, i (p.id)}
								<li role="presentation">
									<button
										type="button"
										role="option"
										id="type-{p.id}"
										tabindex="-1"
										class:active={i === activeIndex}
										aria-selected={platform?.id === p.id}
										onclick={() => choose(p)}
										onpointermove={() => (activeIndex = i)}
									>
										<Icon icon={p.icon} svg={p.iconSvg} size={18} />
										<span>{p.name}</span>
										{#if platform?.id === p.id}<Check size={16} class="tick" />{/if}
									</button>
								</li>
							{:else}
								<li role="presentation" class="none t-small muted">No platform matches.</li>
							{/each}
						</ul>
						<button
							type="button"
							role="option"
							id="type-custom"
							tabindex="-1"
							class="custom"
							class:active={activeIndex === filtered.length}
							aria-selected={platform?.id === 'custom'}
							onclick={() => choose(custom)}
							onpointermove={() => (activeIndex = filtered.length)}
						>
							<Icon icon={custom.icon} svg={custom.iconSvg} size={18} />
							<span>Custom link</span>
							{#if platform?.id === 'custom'}<Check size={16} class="tick" />{/if}
						</button>
					</div>
				{/if}
			</div>
		</div>

		{#if platform?.id === 'custom'}
			<div class="field">
				<label class="label" for="link-icon">Icon</label>
				<div
					class="select-wrap"
					bind:this={iconField}
					onfocusout={(e) => {
						if (iconOpen && !iconField?.contains(e.relatedTarget as Node)) closeIcons();
					}}
				>
					<div class="select" class:open={iconOpen}>
						{#if !iconTyped}
							<Icon {icon} svg={iconSvg} size={18} />
						{/if}
						<input
							id="link-icon"
							bind:this={iconInput}
							bind:value={iconText}
							role="combobox"
							aria-expanded={iconOpen}
							aria-controls="icon-list"
							aria-autocomplete="list"
							aria-activedescendant={iconOpen && iconAll[iconActive] ? `icon-opt-${iconActive}` : undefined}
							placeholder="Search logos"
							autocomplete="off"
							spellcheck="false"
							onclick={openIcons}
							oninput={() => {
								iconTyped = true;
								iconActive = 0;
								iconOpen = true;
							}}
							onkeydown={onIconKeydown}
						/>
						<button
							type="button"
							class="chev-btn"
							tabindex="-1"
							aria-label={iconOpen ? 'Close the list' : 'Show logos'}
							onclick={() => {
								if (iconOpen) closeIcons();
								else {
									iconInput?.focus();
									openIcons();
								}
							}}
						>
							<ChevronDown size={16} class="chev" />
						</button>
					</div>
					{#if iconOpen}
						<div class="dropdown" id="icon-list" role="listbox" aria-label="Logos" transition:fly={{ y: -4, duration: 140 }}>
							<ul class="options" role="presentation">
								{#each iconOptions as o, i (o.ref)}
									<li role="presentation">
										<button
											type="button"
											role="option"
											id="icon-opt-{i}"
											tabindex="-1"
											class:active={i === iconActive}
											aria-selected={o.ref === icon}
											onclick={() => pickIcon(o)}
											onpointermove={() => (iconActive = i)}
										>
											<Icon icon={o.ref} svg={o.svg} size={18} />
											<span>{o.label}</span>
											{#if o.ref === icon}<Check size={16} class="tick" />{/if}
										</button>
									</li>
								{:else}
									<li role="presentation" class="none t-small muted">{searching ? 'Searching...' : 'No logos match.'}</li>
								{/each}
							</ul>
							<button
								type="button"
								role="option"
								id="icon-opt-{iconOptions.length}"
								tabindex="-1"
								class="custom"
								class:active={iconActive === iconOptions.length}
								aria-selected={icon === custom.icon}
								onclick={() => pickIcon({ ref: custom.icon, label: 'Link', svg: custom.iconSvg })}
								onpointermove={() => (iconActive = iconOptions.length)}
							>
								<Icon icon={custom.icon} svg={custom.iconSvg} size={18} />
								<span>Link</span>
								{#if icon === custom.icon}<Check size={16} class="tick" />{/if}
							</button>
						</div>
					{/if}
				</div>
			</div>
		{/if}

		{#if platform}
			<TextField label="Label" limit={30} quietLimit bind:value={label} error={labelError} placeholder="Shown on the button" />
			<TextField
				id="link-url"
				label="Link"
				type={platform.id === 'email' ? 'text' : 'url'}
				bind:value={url}
				error={urlError ?? serverError}
				oninput={() => (serverError = null)}
			/>
		{/if}
	</form>

	{#snippet footer()}
		<Button onclick={onclose} disabled={saving}>Cancel</Button>
		<Button type="submit" form="link-form" variant="primary" loading={saving} disabled={!platform}>
			{#if link}
				{#if !saving}<Save size={16} />{/if} Save link
			{:else}
				{#if !saving}<Plus size={16} />{/if} Add link
			{/if}
		</Button>
	{/snippet}
</Modal>


<style>
	.form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.label {
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
	}
	.select-wrap {
		position: relative;
	}
	.select {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		cursor: text;
		transition: border-color 0.15s ease;
	}
	.select:hover {
		border-color: var(--border-strong);
	}
	.select:focus-within,
	.select.open {
		border-color: var(--accent);
		box-shadow: inset 0 0 0 0.5px var(--accent);
	}
	.select input {
		flex: 1;
		min-width: 0;
		height: 100%;
		border: 0;
		outline: none;
		background: transparent;
		font: inherit;
		color: var(--text-primary);
	}
	.select input::placeholder {
		color: var(--text-muted);
	}
	.chev-btn {
		display: inline-flex;
		margin-right: -4px;
		padding: 4px;
		border-radius: 6px;
		color: var(--text-muted);
	}
	.chev-btn :global(.chev) {
		transition: transform 0.15s ease;
	}
	.select.open .chev-btn :global(.chev) {
		transform: rotate(180deg);
	}
	.dropdown {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 10;
		display: flex;
		flex-direction: column;
		padding: 4px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
	}
	.options {
		max-height: 282px;
		overflow-y: auto;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.options button,
	.custom {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 36px;
		padding: 0 10px;
		border-radius: 6px;
		font-size: 13px;
		text-align: left;
	}
	.options button.active,
	.custom.active {
		background: var(--bg-subtle);
	}
	.options :global(.tick),
	.custom :global(.tick) {
		margin-left: auto;
		color: var(--text-primary);
	}
	/* The plain choice stays under a line at the bottom of the list. */
	.custom {
		position: relative;
		margin-top: 9px;
	}
	.custom::before {
		content: '';
		position: absolute;
		inset: -5px -4px auto;
		height: 1px;
		background: var(--border-default);
	}
	.none {
		padding: 10px 8px;
	}
</style>
