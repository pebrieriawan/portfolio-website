<script lang="ts">
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import { fly } from 'svelte/transition';
	import Pencil from '#lib/components/icons/Pencil.svelte';
	import Upload from '#lib/components/icons/Upload.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';
	import FileText from '#lib/components/icons/FileText.svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import PhotoCropModal from '#lib/components/admin/PhotoCropModal.svelte';
	import Avatar from '#lib/components/site/Avatar.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import UnsavedGuard from '#lib/components/ui/UnsavedGuard.svelte';
	import { postAction } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';
	import { formatSize } from '#lib/format.ts';

	let { data } = $props();

	const pick = (p: typeof data.profile) => ({
		fullName: p.fullName,
		shortName: p.shortName,
		greeting: p.greeting,
		location: p.location,
		publicEmail: p.publicEmail,
		role: p.role,
		intro: p.intro
	});
	let saved = $state(untrack(() => pick(data.profile)));
	let values = $state(untrack(() => pick(data.profile)));
	let errors = $state<Record<string, string>>({});
	let saving = $state(false);
	const dirty = $derived(JSON.stringify(values) !== JSON.stringify(saved));

	// Photo
	let photoMenu = $state(false);
	let photoInput: HTMLInputElement;
	let cropFile = $state<File | null>(null);
	let photoSaving = $state(false);

	function choosePhoto() {
		photoMenu = false;
		photoInput.value = '';
		photoInput.click();
	}
	function onPhotoPicked() {
		const file = photoInput.files?.[0];
		if (!file) return;
		if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return toast('Choose a JPG or PNG photo.', 'error');
		if (file.size > 2 * 1024 * 1024) return toast('The photo must be 2 MB or smaller.', 'error');
		cropFile = file;
	}
	async function savePhoto(blob: Blob) {
		photoSaving = true;
		const body = new FormData();
		body.set('photo', new File([blob], cropFile?.name ?? 'photo.jpg', { type: blob.type }));
		const res = await postAction('?/photo', body);
		photoSaving = false;
		if (!res.ok) return toast(res.message ?? 'Could not save the photo.', 'error');
		cropFile = null;
		toast('Photo updated');
	}
	async function removePhoto() {
		photoMenu = false;
		const res = await postAction('?/removePhoto');
		toast(res.ok ? 'Photo removed' : (res.message ?? 'Could not remove the photo.'), res.ok ? 'success' : 'error');
	}

	// CV
	let cvInput: HTMLInputElement;
	let cvBusy = $state(false);
	async function onCvPicked() {
		const file = cvInput.files?.[0];
		cvInput.value = '';
		if (!file) return;
		if (file.type !== 'application/pdf') return toast('Choose a PDF file.', 'error');
		cvBusy = true;
		const body = new FormData();
		body.set('cv', file);
		const res = await postAction('?/cv', body);
		cvBusy = false;
		toast(res.ok ? 'CV uploaded' : (res.message ?? 'Could not upload the CV.'), res.ok ? 'success' : 'error');
	}
	async function removeCv() {
		cvBusy = true;
		const res = await postAction('?/removeCv');
		cvBusy = false;
		toast(res.ok ? 'CV removed' : (res.message ?? 'Could not remove the CV.'), res.ok ? 'success' : 'error');
	}
</script>

<svelte:window onclick={() => (photoMenu = false)} />
<UnsavedGuard {dirty} />

<form
	id="profile-form"
	method="POST"
	action="?/save"
	class="page"
	use:enhance={() => {
		saving = true;
		return async ({ result, update }) => {
			saving = false;
			if (result.type === 'success') {
				errors = {};
				saved = { ...values };
				toast('Changes saved');
				await update({ reset: false, invalidateAll: true });
			} else if (result.type === 'failure') {
				errors = (result.data?.errors as Record<string, string>) ?? {};
				toast('Check the fields marked in red.', 'error');
			} else {
				toast('Something went wrong. Try again.', 'error');
			}
		};
	}}
>
	<PageHeader title="Profile" subtitle="Your photo, CV and the details shown on your home page.">
		{#snippet actions()}
			<Button type="submit" variant="primary" disabled={!dirty} loading={saving}>
				{#if !saving}<Save size={16} />{/if}
				{saving ? 'Saving...' : 'Save changes'}
			</Button>
		{/snippet}
	</PageHeader>

	<div class="layout">
		<div class="col">
			<Card title="Photo" description="Shown at the top of your home page.">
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
								photoMenu = !photoMenu;
							}}
						>
							<Avatar photoFileId={data.profile.photoFileId} initials={values.shortName || 'PE'} size={92} />
							<span class="pencil"><Pencil size={14} /></span>
						</button>
						{#if photoMenu}
							<div class="menu" role="menu" transition:fly={{ y: -4, duration: 140 }}>
								<p class="menu-title t-caption muted">Profile photo</p>
								<button type="button" role="menuitem" onclick={choosePhoto}><Upload size={16} /> Upload new photo</button>
								{#if data.profile.photoFileId}
									<button type="button" role="menuitem" class="danger" onclick={removePhoto}><Trash size={16} /> Remove photo</button>
								{/if}
							</div>
						{/if}
					</div>
					<div class="photo-text">
						<span class="t-small-medium">Click the photo to edit</span>
						<span class="t-caption muted">JPG or PNG, up to 2 MB</span>
					</div>
				</div>
				<input bind:this={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onchange={onPhotoPicked} />
			</Card>

			<Card title="CV file" description="Used by the Download CV button.">
				{#if data.cv}
					<div class="file-row">
						<span class="file-icon"><FileText size={18} /></span>
						<div class="file-meta">
							<a class="file-name" href="/files/{data.cv.id}" target="_blank" rel="noopener">{data.cv.name}</a>
							<span class="t-caption muted">PDF, {formatSize(data.cv.size)}</span>
						</div>
						<Button size="sm" variant="ghost" iconOnly aria-label="Remove CV" disabled={cvBusy} onclick={removeCv}>
							<Trash size={16} />
						</Button>
					</div>
				{:else}
					<p class="t-small muted">No CV yet. The Download CV button is hidden until you add one.</p>
				{/if}
				<Button block loading={cvBusy} onclick={() => cvInput.click()}>
					{#if !cvBusy}<Upload size={16} />{/if}
					{data.cv ? 'Replace file' : 'Upload file'}
				</Button>
				<input bind:this={cvInput} type="file" accept="application/pdf" hidden onchange={onCvPicked} />
			</Card>
		</div>

		<Card title="Basic info" description="Your name and the text people see first.">
			<div class="fields">
				<TextField label="Full name" name="fullName" bind:value={values.fullName} error={errors.fullName} />
				<TextField
					label="Short name"
					name="shortName"
					bind:value={values.shortName}
					error={errors.shortName}
					helper="Used in the logo."
				/>
				<TextField label="Greeting" name="greeting" bind:value={values.greeting} helper="Shown before your name." />
				<TextField label="Location" name="location" bind:value={values.location} />
				<TextField
					label="Public email"
					name="publicEmail"
					type="email"
					bind:value={values.publicEmail}
					error={errors.publicEmail}
					helper="Used by Send email and Get in touch."
				/>
				<TextField label="Role" name="role" bind:value={values.role} />
				<div class="wide">
					<TextField
						label="Intro"
						name="intro"
						multiline
						limit={160}
						bind:value={values.intro}
						error={errors.intro}
						helper="Shown under your name. Up to 160 characters."
					/>
				</div>
			</div>
		</Card>
	</div>
</form>

{#if cropFile}
	<PhotoCropModal
		file={cropFile}
		saving={photoSaving}
		onchoose={choosePhoto}
		onsave={savePhoto}
		onclose={() => (cropFile = null)}
	/>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr);
		gap: 16px;
		align-items: start;
	}
	.col {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.photo {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.photo-btn-wrap {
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
		right: 0;
		bottom: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		color: var(--text-primary);
		box-shadow: var(--shadow-card);
	}
	.photo-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.menu {
		position: absolute;
		top: calc(100% + 8px);
		left: 0;
		z-index: 20;
		display: flex;
		flex-direction: column;
		min-width: 200px;
		padding: 6px;
		border-radius: 10px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		box-shadow: var(--shadow-pop);
	}
	.menu-title {
		padding: 4px 8px 6px;
	}
	.menu button {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 34px;
		padding: 0 8px;
		border-radius: 6px;
		font-size: 13px;
		font-weight: 500;
		color: var(--text-primary);
		text-align: left;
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
	.file-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 8px 10px 12px;
		border-radius: 10px;
		border: 1px solid var(--border-default);
	}
	.file-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		background: var(--danger-bg);
		color: var(--danger-text);
		flex: none;
	}
	.file-meta {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.file-name {
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.file-name:hover {
		text-decoration: underline;
	}
	.fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
	}
	.wide {
		grid-column: 1 / -1;
	}
	@media (max-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 560px) {
		.fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
