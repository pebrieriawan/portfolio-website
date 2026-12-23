<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { onMount, untrack } from 'svelte';
	import { fly } from 'svelte/transition';
	import Save from '#lib/components/icons/Save.svelte';
	import Pencil from '#lib/components/icons/Pencil.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Calendar from '#lib/components/icons/Calendar.svelte';
	import Clock from '#lib/components/icons/Clock.svelte';
	import Key from '#lib/components/icons/Key.svelte';
	import Power from '#lib/components/icons/Power.svelte';
	import Refresh from '#lib/components/icons/Refresh.svelte';
	import AlertTriangle from '#lib/components/icons/AlertTriangle.svelte';
	import CalLogo from '#lib/components/icons/CalLogo.svelte';
	import AvailabilityModal from '#lib/components/admin/AvailabilityModal.svelte';
	import CalKeyModal from '#lib/components/admin/CalKeyModal.svelte';
	import RemoveModal from '#lib/components/admin/RemoveModal.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import SaveBar from '#lib/components/admin/SaveBar.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import UnsavedGuard from '#lib/components/ui/UnsavedGuard.svelte';
	import { api, postAction, problem } from '#lib/actions.ts';
	import { afterSave, onlyChanged } from '#lib/form-changes.ts';
	import { hoursText, type Hours, type HoursBlock } from '#lib/availability.ts';
	import { shortBookingLink } from '#lib/booking.ts';
	import { showFirstError } from '#lib/focus.ts';
	import { toast } from '#lib/toast.svelte.ts';

	let { data } = $props();

	const pick = (c: Pick<typeof data.contact, 'message' | 'linkText'>) => ({ message: c.message, linkText: c.linkText });
	let saved = $state(untrack(() => pick(data.contact)));
	let values = $state(untrack(() => pick(data.contact)));
	let errors = $state<Record<string, string>>({});
	let saving = $state(false);
	const dirty = $derived(JSON.stringify(values) !== JSON.stringify(saved));

	// Booking link: edited in place, saved on its own.
	let editing = $state(false);
	let link = $state('');
	let linkError = $state<string | null>(null);
	let linkBusy = $state(false);
	let linkInput = $state<HTMLInputElement>();
	const isCal = $derived(/^https:\/\/([a-z0-9-]+\.)*cal\.com(\/|$)/i.test(data.contact.bookingUrl));

	function editLink() {
		link = data.contact.bookingUrl;
		linkError = null;
		editing = true;
		setTimeout(() => linkInput?.focus(), 0);
	}
	async function saveLink(e: Event) {
		e.preventDefault();
		if (linkBusy) return;
		linkBusy = true;
		const body = new FormData();
		const sent = link;
		body.set('bookingUrl', sent);
		const res = await postAction('?/link', body);
		linkBusy = false;
		if (!res.ok) {
			linkError = res.message;
			return;
		}
		// Stays open when something was typed while saving.
		if (link === sent) editing = false;
		toast(sent.trim() ? 'Booking link saved' : 'Booking link removed');
	}

	// Availability: kept on Cal.com. The last known hours show until Cal.com answers.
	let hours = $state<Hours | null>(untrack(() => data.hours));
	let checking = $state(untrack(() => data.connected));
	let calError = $state<string | null>(null);
	/** Cal.com refused the key, so only the key can be changed. */
	let keyRefused = $state(false);
	let calMenu = $state(false);
	let editingKey = $state(false);
	let disconnecting = $state(false);
	let retrying = $state(false);
	let editingHours = $state(false);

	async function checkHours() {
		retrying = !!calError;
		checking = true;
		calError = null;
		keyRefused = false;
		const res = await api<{ hours: Hours | null; reason?: string }>('/admin/api/availability', 'GET');
		if (res.ok) hours = res.data.hours;
		else if (res.status === 401) calError = 'Sign in again';
		else {
			keyRefused = res.data?.reason === 'key';
			calError = keyRefused ? 'API key not accepted' : "Can't reach Cal.com";
		}
		checking = false;
	}
	onMount(() => {
		if (data.connected) checkHours();
	});

	async function saveHours(block: HoursBlock) {
		const res = await api<{ hours: Hours | null; reason?: string }>('/admin/api/availability', 'PUT', block);
		if (!res.ok) {
			return res.data?.reason === 'key' || res.status === 401 || res.status === 0 ? res.message : "Couldn't save. Try again.";
		}
		hours = res.data.hours;
		editingHours = false;
		toast('Changes saved');
		return null;
	}

	async function saveKey(key: string) {
		const first = !data.connected;
		const res = await api<{ hours: Hours | null }>('/admin/api/cal-key', 'PUT', { key });
		if (!res.ok) return res.message;
		hours = res.data.hours;
		calError = null;
		keyRefused = checking = editingKey = false;
		toast(first ? 'Connected' : 'API key changed');
		await invalidateAll();
		return null;
	}
	async function disconnect() {
		const res = await api('/admin/api/cal-key', 'DELETE');
		if (!res.ok) return toast(res.message, 'error');
		hours = calError = null;
		keyRefused = checking = false;
		toast('Disconnected');
		await invalidateAll();
	}
</script>

<svelte:window onclick={() => (calMenu = false)} onkeydown={(e) => e.key === 'Escape' && (calMenu = false)} />

<UnsavedGuard dirty={dirty || (editing && link !== data.contact.bookingUrl)} />

<form
	method="POST"
	action="?/save"
	class="page"
	novalidate
	use:enhance={({ formData }) => {
		saving = true;
		// What's typed while this runs stays unsaved.
		const sent = $state.snapshot(values);
		onlyChanged(formData, sent, saved);
		return async ({ result, update }) => {
			saving = false;
			if (result.type === 'success') {
				errors = {};
				saved = pick(result.data?.saved as Parameters<typeof pick>[0]);
				values = afterSave(values, sent, $state.snapshot(saved));
				toast('Changes saved');
				await update({ reset: false });
			} else if (result.type === 'failure') {
				errors = (result.data?.errors as Record<string, string>) ?? {};
				toast('Check the fields marked in red.', 'error');
				showFirstError();
			} else {
				toast(problem(result), 'error');
			}
		};
	}}
>
	<PageHeader title="Get in touch" subtitle="Manage how visitors can book a call with you.">
		{#snippet actions()}
			<Button type="submit" variant="primary" class="hide-phone" disabled={!dirty} loading={saving}>
				{#if !saving}<Save size={16} />{/if}
				{saving ? 'Saving...' : 'Save changes'}
			</Button>
		{/snippet}
	</PageHeader>

	<div class="layout">
		<div class="left">
			<Card title="Booking link" description="Opens when visitors click the link.">
				{#if editing}
					<div class="link-row">
						<div class="link-field">
							<input
								bind:this={linkInput}
								class="link-input"
								class:invalid={!!linkError}
								type="url"
								inputmode="url"
								aria-label="Booking link"
								aria-invalid={!!linkError}
								aria-describedby={linkError ? 'link-error' : undefined}
								placeholder="https://cal.com/your-name"
								autocomplete="url"
								spellcheck="false"
								bind:value={link}
								oninput={() => (linkError = null)}
								onkeydown={(e) => {
									// Enter saves the link only, not the rest of the page.
									if (e.key === 'Enter') saveLink(e);
									if (e.key === 'Escape' && !linkBusy) (e.stopPropagation(), (editing = false));
								}}
							/>
							{#if linkError}<p id="link-error" class="link-error t-caption" role="alert">{linkError}</p>{/if}
						</div>
						<div class="link-actions">
							<Button onclick={() => (editing = false)} disabled={linkBusy}>Cancel</Button>
							<Button variant="primary" loading={linkBusy} onclick={saveLink}>Save</Button>
						</div>
					</div>
				{:else}
					<div class="item">
						{#if data.contact.bookingUrl}
							<span class="tile" class:cal={isCal} aria-hidden="true">
								{#if isCal}<CalLogo />{:else}<Calendar size={20} />{/if}
							</span>
							<div class="item-text">
								<a class="item-name" href={data.contact.bookingUrl} target="_blank" rel="noopener" title={data.contact.bookingUrl}
									>{shortBookingLink(data.contact.bookingUrl)}</a
								>
								<span class="t-caption muted">Your booking page</span>
							</div>
						{:else}
							<span class="tile" aria-hidden="true"><Calendar size={20} /></span>
							<div class="item-text">
								<span class="item-name">No booking link yet</span>
								<span class="t-caption muted">Not shown on your site</span>
							</div>
						{/if}
						<Button size="sm" class="edit-btn" aria-label={data.contact.bookingUrl ? 'Edit booking link' : 'Add booking link'} onclick={editLink}>
							{#if data.contact.bookingUrl}<Pencil size={16} />{:else}<Plus size={16} />{/if}
							<span class="edit-text">{data.contact.bookingUrl ? 'Edit' : 'Add'}</span>
						</Button>
					</div>
				{/if}
			</Card>

			<Card title="Availability" description="When you can take calls.">
				<div class="item">
					<span class="tile" class:alert={!!calError} aria-hidden="true">
						{#if calError}<AlertTriangle size={20} />{:else}<Clock size={20} />{/if}
					</span>
					<div class="item-text" aria-live="polite">
						{#if data.connected}
							<span class="item-name" title={hours ? hoursText(hours) : undefined}>{hours ? hoursText(hours) : 'No hours yet'}</span>
							<span class="t-caption status" class:muted={!calError} class:danger={!!calError}>
								{#if checking}Checking Cal.com...{:else if calError}{calError}{:else if hours}Synced with Cal.com{:else}Not shown on your site{/if}
							</span>
						{:else}
							<span class="item-name">Not connected yet</span>
							<span class="t-caption status muted">Add your API key</span>
						{/if}
					</div>
					{#if !data.connected}
						<Button size="sm" class="edit-btn" aria-label="Connect Cal.com" onclick={() => (editingKey = true)}>
							<Plus size={16} />
							<span class="edit-text">Connect</span>
						</Button>
					{:else if (calError && !keyRefused) || (checking && retrying)}
						<Button size="sm" class="edit-btn" aria-label="Retry Cal.com" loading={checking} onclick={checkHours}>
							{#if !checking}<Refresh size={16} />{/if}
							<span class="edit-text">Retry</span>
						</Button>
					{:else}
						<div class="menu-wrap">
							<Button
								size="sm"
								class="edit-btn"
								aria-label="Edit availability"
								aria-haspopup="menu"
								aria-expanded={calMenu}
								loading={checking}
								onclick={(e: MouseEvent) => {
									e.stopPropagation();
									calMenu = !calMenu;
								}}
							>
								{#if !checking}<Pencil size={16} />{/if}
								<span class="edit-text">Edit</span>
							</Button>
							{#if calMenu}
								<div class="menu" role="menu" transition:fly={{ y: -4, duration: 140 }}>
									{#if !keyRefused}
										<button type="button" role="menuitem" onclick={() => (editingHours = true)}>
											<Clock size={16} strokeWidth={1.8} />
											{hours ? 'Edit hours' : 'Add hours'}
										</button>
									{/if}
									<button type="button" role="menuitem" onclick={() => (editingKey = true)}>
										<Key size={16} strokeWidth={1.8} /> Change API key
									</button>
									<button type="button" role="menuitem" class="danger" onclick={() => (disconnecting = true)}>
										<Power size={16} strokeWidth={1.8} /> Disconnect
									</button>
								</div>
							{/if}
						</div>
					{/if}
				</div>
			</Card>
		</div>

		<Card title="Book a call" description="Shown at the bottom of your home page." gap={20}>
			<div class="fields">
				<TextField
					label="Message"
					name="message"
					bind:value={values.message}
					limit={120}
					quietLimit
					error={errors.message}
					oninput={() => delete errors.message}
					helper="Shown before the link."
				/>
				<TextField
					label="Link text"
					name="linkText"
					bind:value={values.linkText}
					limit={40}
					quietLimit
					error={data.contact.bookingUrl ? errors.linkText : null}
					helper="Shown after the message."
					oninput={() => delete errors.linkText}
				/>
			</div>
		</Card>
	</div>

	<SaveBar show={dirty || saving}>
		<Button onclick={() => ((values = { ...saved }), (errors = {}))} disabled={saving}>Discard</Button>
		<Button type="submit" variant="primary" loading={saving}>
			{#if !saving}<Save size={16} />{/if}
			{saving ? 'Saving...' : 'Save changes'}
		</Button>
	</SaveBar>
</form>

{#if editingHours}
	<AvailabilityModal {hours} onsave={saveHours} onclose={() => (editingHours = false)} />
{/if}

{#if editingKey}
	<CalKeyModal current={data.keyEnd} onsave={saveKey} onclose={() => (editingKey = false)} />
{/if}

{#if disconnecting}
	<RemoveModal
		title="Disconnect Cal.com?"
		description="Your hours will no longer show on your site."
		action="Disconnect"
		plain
		onremove={disconnect}
		onclose={() => (disconnecting = false)}
	/>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	/* Same split as Profile: small cards on the left, fields on the right, ending level. */
	.layout {
		display: grid;
		grid-template-columns: min(404px, 40%) minmax(0, 1fr);
		gap: 16px;
		align-items: stretch;
	}
	.left {
		display: flex;
		flex-direction: column;
		gap: 16px;
		min-width: 0;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.item {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}
	.tile {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		flex: none;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-subtle);
		color: var(--text-secondary);
	}
	/* The Cal.com app icon keeps its own colors in both themes. */
	.tile.cal {
		background: #292929;
		color: #fff;
		overflow: hidden;
	}
	.tile.alert,
	.status.danger {
		color: var(--danger-text);
	}
	.status {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.item-text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.item-name {
		font-size: 13px;
		font-weight: 500;
		color: var(--text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	a.item-name:hover {
		text-decoration: underline;
	}
	/* The same menu as the CV card in Profile. */
	.menu-wrap {
		position: relative;
		flex: none;
	}
	.menu {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		z-index: 20;
		display: flex;
		flex-direction: column;
		gap: 1px;
		width: 220px;
		padding: 6px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
	}
	.menu button {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 40px;
		padding: 0 10px;
		border-radius: 6px;
		font-size: 13px;
		font-weight: 500;
		color: var(--text-primary);
		text-align: left;
	}
	.menu button:not(.danger) :global(svg) {
		color: var(--text-secondary);
	}
	.menu button:hover {
		background: var(--bg-subtle);
	}
	.menu button.danger {
		color: var(--danger-text);
	}
	.menu button.danger:hover {
		background: var(--danger-bg);
	}
	/* The same edit row as the Email card in Profile. */
	.link-row {
		display: flex;
		align-items: flex-start;
		gap: 8px;
	}
	.link-field {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}
	.link-input {
		width: 100%;
		min-width: 0;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		color: var(--text-primary);
		/* A long link ends in an ellipsis until you click into it. */
		text-overflow: ellipsis;
	}
	.link-input:focus {
		outline: none;
		border-color: var(--accent);
		box-shadow: inset 0 0 0 0.5px var(--accent);
	}
	.link-input.invalid {
		border-color: var(--danger-text);
		box-shadow: inset 0 0 0 0.5px var(--danger-text);
	}
	.link-error {
		margin: 0;
		color: var(--danger-text);
	}
	.link-actions {
		display: flex;
		flex: none;
		gap: 8px;
		margin-top: 2px;
	}
	/* Narrower buttons, so the link keeps its room. */
	.link-actions :global(.btn) {
		padding: 0 10px;
	}
	/* Beside the sidebar, two columns get too narrow below this width. */
	@media (max-width: 1260px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 760px) {
		.link-row {
			flex-direction: column;
			align-items: stretch;
			gap: 12px;
		}
		.link-actions {
			justify-content: flex-end;
			margin-top: 0;
		}
		.link-actions :global(.btn) {
			padding: 0 14px;
		}
		/* Like Profile on a phone: the Edit button is the pencil alone. */
		.item :global(.edit-btn) {
			width: 32px;
			padding: 0;
		}
		.edit-text {
			display: none;
		}
	}
</style>
