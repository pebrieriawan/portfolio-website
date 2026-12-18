<script lang="ts">
	import { fly } from 'svelte/transition';
	import { untrack } from 'svelte';
	import ChevronDown from '#lib/components/icons/ChevronDown.svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { linkError, type Platform } from '#lib/platforms.ts';

	type P = Platform & { iconSvg: string | null };
	interface Props {
		platforms: P[];
		/** The link being edited. Leave out to add a new one. */
		link?: { platform: string; label: string; url: string };
		/** Hide the Email type, because there already is an Email link. */
		hideEmail?: boolean;
		/** icon is only sent when adding, or when the type changed. */
		onsave: (link: { platform: string; label: string; url: string; icon?: string }) => Promise<string | null>;
		onclose: () => void;
	}
	let { platforms, link, hideEmail = false, onsave, onclose }: Props = $props();

	const list = $derived(platforms.filter((p) => p.id !== 'custom' && !(hideEmail && p.id === 'email')));
	const custom = $derived(platforms.find((p) => p.id === 'custom')!);

	const start = untrack(() => (link ? (platforms.find((p) => p.id === link.platform) ?? platforms.find((p) => p.id === 'custom')!) : null));
	let platform = $state<P | null>(start);
	let label = $state(untrack(() => link?.label ?? ''));
	let url = $state(untrack(() => link?.url ?? ''));
	let open = $state(false);
	let q = $state('');
	let tried = $state(false);
	let serverError = $state<string | null>(null);
	let saving = $state(false);

	const filtered = $derived(list.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase())));
	const urlError = $derived(platform && tried ? linkError(url, platform) : null);
	const labelError = $derived(tried && !label.trim() ? 'Add a label.' : null);

	function choose(p: P) {
		const prevLabel = platform?.name;
		platform = p;
		if (!label || label === prevLabel) label = p.id === 'custom' ? '' : p.name;
		url = p.prefix;
		open = false;
		q = '';
		tried = false;
		serverError = null;
		setTimeout(() => document.getElementById('link-url')?.focus(), 0);
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!platform) {
			open = true;
			return;
		}
		tried = true;
		if (urlError || labelError) return;
		saving = true;
		const changedType = !link || platform.id !== start?.id;
		serverError = await onsave({
			platform: platform.id,
			label: label.trim(),
			url: url.trim(),
			...(changedType ? { icon: platform.icon } : {})
		});
		saving = false;
	}
</script>

<Modal
	title={link ? 'Edit link' : 'Add a link'}
	description={link ? 'Change this button under Find me on.' : 'It will show as a button under Find me on.'}
	{onclose}
>
	<form id="link-form" class="form" onsubmit={submit} novalidate>
		<div class="field">
			<span class="label" id="type-label">Type</span>
			<div class="select-wrap">
				<button
					type="button"
					class="select"
					aria-haspopup="listbox"
					aria-expanded={open}
					aria-labelledby="type-label"
					data-autofocus
					onclick={() => (open = !open)}
				>
					{#if platform}
						<Icon icon={platform.icon} svg={platform.iconSvg} size={16} />
						<span>{platform.name}</span>
					{:else}
						<span class="placeholder">Choose a platform</span>
					{/if}
					<ChevronDown size={16} class="chev" />
				</button>
				{#if open}
					<div class="dropdown" transition:fly={{ y: -4, duration: 140 }}>
						<label class="search">
							<Search size={16} />
							<!-- svelte-ignore a11y_autofocus -->
							<input type="search" placeholder="Search platforms" bind:value={q} autofocus aria-label="Search platforms" />
						</label>
						<ul class="options" role="listbox" aria-labelledby="type-label">
							{#each filtered as p (p.id)}
								<li>
									<button type="button" role="option" aria-selected={platform?.id === p.id} onclick={() => choose(p)}>
										<Icon icon={p.icon} svg={p.iconSvg} size={16} />
										<span>{p.name}</span>
										{#if platform?.id === p.id}<Check size={16} class="tick" />{/if}
									</button>
								</li>
							{:else}
								<li class="none t-small muted">No platform matches.</li>
							{/each}
						</ul>
						<button type="button" class="custom" onclick={() => choose(custom)}>
							<Icon icon={custom.icon} svg={custom.iconSvg} size={16} />
							<span>Custom link</span>
						</button>
					</div>
				{/if}
			</div>
		</div>

		{#if platform}
			<TextField label="Label" bind:value={label} error={labelError} placeholder="Shown on the button" />
			<TextField
				id="link-url"
				label="Link"
				type={platform.id === 'email' ? 'text' : 'url'}
				bind:value={url}
				error={urlError ?? serverError}
				helper={platform.hint}
				oninput={() => (serverError = null)}
			/>
		{/if}
	</form>

	{#snippet footer()}
		<Button onclick={onclose}>Cancel</Button>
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
		text-align: left;
	}
	.select:hover {
		border-color: var(--border-strong);
	}
	.select[aria-expanded='true'] {
		border-color: var(--accent);
	}
	.select :global(.chev) {
		margin-left: auto;
		color: var(--text-muted);
	}
	.placeholder {
		color: var(--text-muted);
	}
	.dropdown {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 10;
		display: flex;
		flex-direction: column;
		padding: 6px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
	}
	.search {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 36px;
		padding: 0 8px;
		margin-bottom: 4px;
		border-radius: 6px;
		background: var(--bg-subtle);
		color: var(--text-muted);
	}
	.search input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: none;
		background: transparent;
		font-size: 13px;
		color: var(--text-primary);
	}
	.options {
		max-height: 220px;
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
		height: 34px;
		padding: 0 8px;
		border-radius: 6px;
		font-size: 13px;
		text-align: left;
	}
	.options button:hover,
	.custom:hover {
		background: var(--bg-subtle);
	}
	.options :global(.tick) {
		margin-left: auto;
		color: var(--accent-strong);
	}
	.custom {
		margin-top: 4px;
		border-top: 1px solid var(--border-default);
		border-radius: 0 0 6px 6px;
		padding-top: 2px;
		height: 38px;
		font-weight: 500;
	}
	.none {
		padding: 10px 8px;
	}
</style>
