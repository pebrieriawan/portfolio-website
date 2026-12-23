<script lang="ts">
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import { fly } from 'svelte/transition';
	import Pencil from '#lib/components/icons/Pencil.svelte';
	import Upload from '#lib/components/icons/Upload.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import FileText from '#lib/components/icons/FileText.svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Plus from '#lib/components/icons/Plus.svelte';
	import Mail from '#lib/components/icons/Mail.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import SaveBar from '#lib/components/admin/SaveBar.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import PhotoCropModal from '#lib/components/admin/PhotoCropModal.svelte';
	import RemoveModal from '#lib/components/admin/RemoveModal.svelte';
	import Avatar from '#lib/components/site/Avatar.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { callName } from '#lib/names.ts';
	import TextField from '#lib/components/ui/TextField.svelte';
	import UnsavedGuard from '#lib/components/ui/UnsavedGuard.svelte';
	import { postAction, problem } from '#lib/actions.ts';
	import { afterSave, onlyChanged } from '#lib/form-changes.ts';
	import { showFirstError } from '#lib/focus.ts';
	import { toast } from '#lib/toast.svelte.ts';
	import { formatSize } from '#lib/format.ts';

	let { data } = $props();

	const pick = (p: Pick<typeof data.profile, 'fullName' | 'nickname' | 'greeting' | 'intro'>) => ({
		fullName: p.fullName,
		nickname: p.nickname,
		greeting: p.greeting,
		intro: p.intro
	});
	let saved = $state(untrack(() => pick(data.profile)));
	let values = $state(untrack(() => pick(data.profile)));
	let errors = $state<Record<string, string>>({});
	let saving = $state(false);
	const dirty = $derived(JSON.stringify(values) !== JSON.stringify(saved));

	// Photo: cropped in a window first, then saved on its own.
	let photoMenu = $state(false);
	let photoInput: HTMLInputElement;
	let cropFile = $state<File | null>(null);
	let photoSaving = $state(false);
	let photoError = $state<string | null>(null);

	function choosePhoto() {
		photoMenu = false;
		photoInput.value = '';
		photoInput.click();
	}
	function onPhotoPicked() {
		const file = photoInput.files?.[0];
		if (!file) return;
		photoError = null;
		if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) photoError = 'Choose a JPG or PNG photo.';
		else if (file.size > 2 * 1024 * 1024) photoError = 'The photo must be 2 MB or smaller.';
		else cropFile = file;
	}
	async function savePhoto(blob: Blob) {
		photoError = null;
		photoSaving = true;
		const body = new FormData();
		body.set('photo', new File([blob], cropFile?.name ?? 'photo.jpg', { type: blob.type }));
		const res = await postAction('?/photo', body);
		photoSaving = false;
		if (!res.ok) return (photoError = res.message ?? 'Could not save the photo.');
		cropFile = null;
		toast('Photo updated');
	}
	/** What the window is asking about. */
	let removing = $state<'photo' | 'cv' | null>(null);
	async function removePhoto() {
		photoError = null;
		const res = await postAction('?/removePhoto');
		toast(res.ok ? 'Photo removed' : (res.message ?? 'Could not remove the photo.'), res.ok ? 'success' : 'error');
	}

	// CV: saved as soon as it's chosen.
	let cvInput: HTMLInputElement;
	let cvBusy = $state(false);
	let cvError = $state<string | null>(null);
	async function onCvPicked() {
		const file = cvInput.files?.[0];
		cvInput.value = '';
		if (!file) return;
		cvError = null;
		if (file.type !== 'application/pdf') return (cvError = 'Choose a PDF file.');
		if (file.size > 10 * 1024 * 1024) return (cvError = 'The CV must be 10 MB or smaller.');
		cvBusy = true;
		const body = new FormData();
		body.set('cv', file);
		const res = await postAction('?/cv', body);
		cvBusy = false;
		if (!res.ok) return (cvError = res.message ?? 'Could not upload the CV.');
		toast('CV uploaded');
	}
	let cvMenu = $state(false);
	function chooseCv() {
		cvMenu = false;
		cvInput.click();
	}
	async function removeCv() {
		cvError = null;
		cvBusy = true;
		const res = await postAction('?/removeCv');
		cvBusy = false;
		toast(res.ok ? 'CV removed' : (res.message ?? 'Could not remove the CV.'), res.ok ? 'success' : 'error');
	}

	// Email: edited in place, saved on its own.
	let editingEmail = $state(false);
	let email = $state('');
	let emailError = $state<string | null>(null);
	let emailBusy = $state(false);
	let emailInput = $state<HTMLInputElement>();
	function editEmail() {
		email = data.profile.email;
		emailError = null;
		editingEmail = true;
		setTimeout(() => emailInput?.focus(), 0);
	}
	async function saveEmail(e: Event) {
		e.preventDefault();
		if (emailBusy) return;
		emailBusy = true;
		const body = new FormData();
		const sent = email;
		body.set('email', sent);
		const res = await postAction('?/email', body);
		emailBusy = false;
		if (!res.ok) {
			emailError = res.message;
			return;
		}
		// Stays open when something was typed while saving.
		if (email === sent) editingEmail = false;
		toast(sent.trim() ? 'Email saved' : 'Email removed');
	}
	const isGmail = $derived(/@(gmail|googlemail)\.com$/i.test(data.profile.email));
</script>

<svelte:window
	onclick={() => ((photoMenu = false), (cvMenu = false))}
	onkeydown={(e) => e.key === 'Escape' && ((photoMenu = false), (cvMenu = false))}
/>
<UnsavedGuard dirty={dirty || (editingEmail && email !== data.profile.email)} />

{#snippet editButton(label: string, onclick: (e: MouseEvent) => void, { add = false, busy = false, ...menu }: { add?: boolean; busy?: boolean; 'aria-haspopup'?: 'menu'; 'aria-expanded'?: boolean } = {})}
	<Button size="sm" class="edit-btn" aria-label={label} {onclick} loading={busy} {...menu}>
		{#if add}<Plus size={16} />{:else if !busy}<Pencil size={16} />{/if}
		<span class="edit-text">{add ? 'Add' : 'Edit'}</span>
	</Button>
{/snippet}

<form
	id="profile-form"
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
				await update({ reset: false, invalidateAll: true });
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
	<PageHeader title="Profile" subtitle="Manage how you introduce yourself on your site.">
		{#snippet actions()}
			<Button type="submit" variant="primary" class="hide-phone" disabled={!dirty} loading={saving}>
				{#if !saving}<Save size={16} />{/if}
				{saving ? 'Saving...' : 'Save changes'}
			</Button>
		{/snippet}
	</PageHeader>

	<div class="layout">
		<div class="col">
			<Card title="Photo" description="Shown on your home page.">
				<div class="photo">
					<div class="photo-btn-wrap">
						<button
							type="button"
							class="photo-btn"
							aria-label="Edit profile photo"
							aria-haspopup="menu"
							aria-expanded={photoMenu}
							onclick={(e) => {
								e.stopPropagation();
								cvMenu = false;
								photoMenu = !photoMenu;
							}}
						>
							<Avatar photoFileId={data.profile.photoFileId} initials={data.logoText} size={76} />
							<span class="pencil"><Pencil size={14} strokeWidth={1.4} /></span>
						</button>
						{#if photoMenu}
							<div class="menu" role="menu" transition:fly={{ y: -4, duration: 140 }}>
								<p class="menu-title t-caption muted">Profile photo</p>
								<button type="button" role="menuitem" onclick={choosePhoto}><Upload size={16} strokeWidth={1.6} /> Upload new photo</button>
								{#if data.profile.photoFileId}
									<button type="button" role="menuitem" class="danger" onclick={() => ((removing = 'photo'), (photoMenu = false))}><Trash size={16} strokeWidth={1.6} /> Remove photo</button>
								{/if}
							</div>
						{/if}
					</div>
					<div class="photo-text">
						<span class="t-small-medium">Click the photo to edit</span>
						<span class="t-caption muted">JPG or PNG, up to 2&nbsp;MB</span>
					</div>
				</div>
				{#if photoError && !cropFile}<p class="field-error t-caption" role="alert">{photoError}</p>{/if}
				<input bind:this={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onchange={onPhotoPicked} />
			</Card>

			<Card title="CV file" description={data.cv ? 'Used by the Download CV button.' : 'The Download CV button is hidden.'}>
				<div class="item">
					{#if data.cv}
						<span class="tile" aria-hidden="true">
								<svg class="pdf" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
									<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" />
								</svg>
								<b>PDF</b>
							</span>
						<div class="item-text">
							<a class="item-name" href="/files/{data.cv.id}" target="_blank" rel="noopener">{data.cv.name}</a>
							<span class="t-caption muted">PDF, {formatSize(data.cv.size)}</span>
						</div>
						<div class="menu-wrap">
							{@render editButton('Edit CV file', (e) => {
								e.stopPropagation();
								photoMenu = false;
								cvMenu = !cvMenu;
							}, { busy: cvBusy, 'aria-haspopup': 'menu', 'aria-expanded': cvMenu })}
							{#if cvMenu}
								<div class="menu right" role="menu" transition:fly={{ y: -4, duration: 140 }}>
									<p class="menu-title t-caption muted">CV file</p>
									<button type="button" role="menuitem" onclick={chooseCv}><Upload size={16} strokeWidth={1.6} /> Replace file</button>
									<button type="button" role="menuitem" class="danger" onclick={() => ((removing = 'cv'), (cvMenu = false))}><Trash size={16} strokeWidth={1.6} /> Remove file</button>
								</div>
							{/if}
						</div>
					{:else}
						<span class="tile" aria-hidden="true"><FileText size={20} /></span>
						<div class="item-text">
							<span class="item-name">No CV yet</span>
							<span class="t-caption muted">PDF only</span>
						</div>
						<Button size="sm" class="edit-btn" aria-label="Upload CV" loading={cvBusy} onclick={() => cvInput.click()}>
							{#if !cvBusy}<Upload size={16} />{/if}<span class="edit-text">Upload</span>
						</Button>
					{/if}
				</div>
				{#if cvError}<p class="field-error t-caption" role="alert">{cvError}</p>{/if}
				<input bind:this={cvInput} type="file" accept="application/pdf" hidden onchange={onCvPicked} />
			</Card>

			<Card title="Email" description={editingEmail || data.profile.email ? 'Used by the Send email button.' : 'The Send email button is hidden.'}>
				{#if editingEmail}
					<div class="email-row">
						<div class="email-field">
							<input
								bind:this={emailInput}
								class="email-input"
								class:invalid={!!emailError}
								type="email"
								aria-label="Email"
								aria-invalid={!!emailError}
								aria-describedby={emailError ? 'email-error' : undefined}
								placeholder="you@example.com"
								autocomplete="email"
								bind:value={email}
								oninput={() => (emailError = null)}
								onkeydown={(e) => {
									// Enter saves the email only, not the rest of the page.
									if (e.key === 'Enter') saveEmail(e);
									if (e.key === 'Escape' && !emailBusy) (e.stopPropagation(), (editingEmail = false));
								}}
							/>
							{#if emailError}<p id="email-error" class="field-error t-caption" role="alert">{emailError}</p>{/if}
						</div>
						<div class="email-actions">
							<Button onclick={() => (editingEmail = false)} disabled={emailBusy}>Cancel</Button>
							<Button variant="primary" loading={emailBusy} onclick={saveEmail}>Save</Button>
						</div>
					</div>
				{:else}
					<div class="item">
						{#if data.profile.email}
							<span class="tile" aria-hidden="true">
								{#if isGmail}<Icon icon="logos:google-gmail" svg={data.gmailSvg} size={20} />{:else}<Mail size={20} />{/if}
							</span>
							<div class="item-text">
								<span class="item-name" title={data.profile.email}>{data.profile.email}</span>
								<span class="t-caption muted">Shown on your site</span>
							</div>
							{@render editButton('Edit email', editEmail)}
						{:else}
							<span class="tile" aria-hidden="true"><Mail size={20} /></span>
							<div class="item-text">
								<span class="item-name">No email yet</span>
								<span class="t-caption muted">Not shown on your site</span>
							</div>
							{@render editButton('Add email', editEmail, { add: true })}
						{/if}
					</div>
				{/if}
			</Card>
		</div>

		<Card title="Basic info" description="This text appears on your home page." gap={20}>
			<div class="fields">
				<TextField
					label="Greeting"
					name="greeting"
					limit={60}
					quietLimit
					bind:value={values.greeting}
					error={errors.greeting}
					oninput={() => delete errors.greeting}
					helper="Shown before your name."
				/>
				<div class="names">
					<TextField
						label="Display name"
						name="fullName"
						limit={60}
						quietLimit
						bind:value={values.fullName}
						error={errors.fullName}
						oninput={() => delete errors.fullName}
						helper="Shown on your home page."
					/>
					<TextField
						label="Nickname"
						name="nickname"
						limit={30}
						quietLimit
						placeholder={callName('', values.fullName)}
						bind:value={values.nickname}
						error={errors.nickname}
						oninput={() => delete errors.nickname}
						helper="Used to greet you in the dashboard."
					/>
				</div>
				<div class="intro">
					<TextField
						label="Intro"
						name="intro"
						multiline
						limit={160}
						bind:value={values.intro}
						error={errors.intro}
						oninput={() => delete errors.intro}
						helper="Shown under your name."
					/>
				</div>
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

{#if cropFile}
	<PhotoCropModal
		file={cropFile}
		saving={photoSaving}
		error={photoError}
		onchoose={choosePhoto}
		onsave={savePhoto}
		onclose={() => ((cropFile = null), (photoError = null))}
	/>
{/if}

{#if removing === 'photo'}
	<RemoveModal
		title="Remove your photo?"
		description="Your initials will show on the home page instead."
		onremove={removePhoto}
		onclose={() => (removing = null)}
	/>
{:else if removing === 'cv'}
	<RemoveModal
		title="Remove your CV?"
		description="The Download CV button will be hidden until you add a new file."
		onremove={removeCv}
		onclose={() => (removing = null)}
	/>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	.layout {
		display: grid;
		grid-template-columns: min(404px, 40%) minmax(0, 1fr);
		gap: 16px;
		align-items: stretch;
	}
	.col {
		display: flex;
		flex-direction: column;
		gap: 16px;
		min-width: 0;
	}
	.photo {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.photo-btn-wrap,
	.menu-wrap {
		position: relative;
	}
	.photo-btn {
		position: relative;
		display: inline-flex;
		border-radius: 50%;
	}
	.photo-btn:hover :global(.avatar) {
		filter: brightness(0.95);
	}
	.pencil {
		position: absolute;
		right: -3px;
		bottom: -3px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: var(--bg-inverse);
		border: 2px solid var(--bg-surface);
		color: var(--text-inverse);
	}
	.photo-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.menu {
		position: absolute;
		top: calc(100% + 10px);
		left: 0;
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
	.menu.right {
		top: calc(100% + 6px);
		left: auto;
		right: 0;
	}
	.menu-title {
		padding: 8px 10px 6px;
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
	.item {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}
	.tile {
		position: relative;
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
	/* A file icon with a small red PDF tag, like a document icon. */
	.pdf {
		color: var(--text-muted);
	}
	.tile b {
		position: absolute;
		left: 10px;
		top: 21px;
		width: 18px;
		height: 8px;
		border-radius: 1px;
		background: #dc2626;
		color: #fff;
		font-size: 6px;
		font-weight: 500;
		line-height: 8px;
		text-align: center;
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
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	a.item-name:hover {
		text-decoration: underline;
	}
	.email-row {
		display: flex;
		align-items: flex-start;
		gap: 8px;
	}
	.email-field {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}
	.field-error {
		margin: 0;
		color: var(--danger-text);
	}
	.email-input {
		width: 100%;
		min-width: 0;
		height: 40px;
		padding: 0 12px;
		border-radius: 8px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		color: var(--text-primary);
	}
	.email-input:focus {
		outline: none;
		border-color: var(--accent);
		box-shadow: inset 0 0 0 0.5px var(--accent);
	}
	.email-input.invalid {
		border-color: var(--danger-text);
		box-shadow: inset 0 0 0 0.5px var(--danger-text);
	}
	.email-actions {
		display: flex;
		gap: 8px;
		flex: none;
		margin-top: 2px;
	}
	/* Narrower buttons, so the address keeps its room. */
	.email-actions :global(.btn) {
		padding: 0 10px;
	}
	.fields {
		display: flex;
		flex-direction: column;
		flex: 1;
		gap: 20px;
	}
	.names {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 20px 16px;
		align-items: start;
	}
	/* The Intro box grows so Basic info ends with the left column. */
	.intro {
		display: flex;
		flex: 1;
		flex-direction: column;
	}
	.intro :global(.field) {
		flex: 1;
	}
	.intro :global(textarea) {
		flex: 1;
		min-height: 104px;
	}
	/* Beside the sidebar, two columns get too narrow below this width. */
	@media (max-width: 1260px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 760px) {
		.names {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The Edit buttons become icon-only, so the address fits. */
		.item :global(.edit-btn) {
			width: 32px;
			padding: 0;
		}
		.edit-text {
			display: none;
		}
		.email-row {
			flex-direction: column;
			align-items: stretch;
			gap: 12px;
		}
		.email-actions {
			justify-content: flex-end;
			margin-top: 0;
		}
		.email-actions :global(.btn) {
			padding: 0 14px;
		}
	}
</style>
