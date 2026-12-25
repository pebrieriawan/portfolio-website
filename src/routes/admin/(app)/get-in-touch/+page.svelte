<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount, untrack } from 'svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Pencil from '#lib/components/icons/Pencil.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Calendar from '#lib/components/icons/Calendar.svelte';
	import Clock from '#lib/components/icons/Clock.svelte';
	import Refresh from '#lib/components/icons/Refresh.svelte';
	import AlertTriangle from '#lib/components/icons/AlertTriangle.svelte';
	import CalLogo from '#lib/components/icons/CalLogo.svelte';
	import AvailabilityModal from '#lib/components/admin/AvailabilityModal.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import SaveBar from '#lib/components/admin/SaveBar.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import UnsavedGuard from '#lib/components/ui/UnsavedGuard.svelte';
	import { api, postAction, problem } from '#lib/actions.ts';
	import { afterSave, onlyChanged } from '#lib/form-changes.ts';
	import { hoursText, zoneName, type Hours, type HoursBlock } from '#lib/availability.ts';
	import { shortBookingLink } from '#lib/booking.ts';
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
	let retrying = $state(false);
	let editingHours = $state(false);
	const zone = $derived(hours?.timeZone ?? data.zone);

	async function checkHours() {
		retrying = !!calError;
		checking = true;
		calError = null;
		const res = await api<{ hours: Hours | null; reason?: string }>('/admin/api/availability', 'GET').catch(() => null);
		if (res?.ok) hours = res.data.hours;
		else if (res?.status === 401) calError = 'Sign in again';
		else calError = res?.data?.reason === 'key' ? 'API key not accepted' : "Can't reach Cal.com";
		checking = false;
	}
	onMount(() => {
		if (data.connected) checkHours();
	});

	async function saveHours(block: HoursBlock) {
		const res = await api<{ hours: Hours | null; reason?: string }>('/admin/api/availability', 'PUT', block).catch(() => null);
		if (!res?.ok) {
			return res?.data?.reason === 'key' || res?.status === 401 ? res.message : "Couldn't save to Cal.com. Try again.";
		}
		hours = res.data.hours;
		editingHours = false;
		toast('Changes saved');
		return null;
	}
</script>

<UnsavedGuard {dirty} />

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
									if (e.key === 'Escape') (e.stopPropagation(), (editing = false));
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

			<Card title="Availability" description="When you can take calls, in {zoneName(zone)}.">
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
							<span class="t-caption status muted">Set CAL_API_KEY to show your hours</span>
						{/if}
					</div>
					{#if calError || (checking && retrying)}
						<Button size="sm" class="edit-btn" aria-label="Retry Cal.com" loading={checking} onclick={checkHours}>
							{#if !checking}<Refresh size={16} />{/if}
							<span class="edit-text">Retry</span>
						</Button>
					{:else if data.connected}
						<Button
							size="sm"
							class="edit-btn"
							aria-label={hours ? 'Edit availability' : 'Add availability'}
							loading={checking}
							onclick={() => (editingHours = true)}
						>
							{#if !checking}{#if hours}<Pencil size={16} />{:else}<Plus size={16} />{/if}{/if}
							<span class="edit-text">{hours ? 'Edit' : 'Add'}</span>
						</Button>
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
					maxlength={120}
					helper="Shown before the link."
				/>
				<TextField
					label="Link text"
					name="linkText"
					bind:value={values.linkText}
					maxlength={40}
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
	<AvailabilityModal {hours} timeZone={zone} onsave={saveHours} onclose={() => (editingHours = false)} />
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	/* Same split as Profile: the small cards on the left, the fields on the right, ending on the same line. */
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
	@media (max-width: 960px) {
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
