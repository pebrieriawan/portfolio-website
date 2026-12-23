<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { untrack, type Snippet } from 'svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Upload from '#lib/components/icons/Upload.svelte';
	import ImageIcon from '#lib/components/icons/Image.svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import PageHeader from './PageHeader.svelte';
	import IconPicker from './IconPicker.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import Toggle from '#lib/components/ui/Toggle.svelte';
	import IconTile from '#lib/components/ui/IconTile.svelte';
	import UnsavedGuard from '#lib/components/ui/UnsavedGuard.svelte';
	import { api, problem, signedOut } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';
	import { isGithubUrl } from '#lib/project-source.ts';
	import { onlyChanged } from '#lib/form-changes.ts';
	import { showFirstError } from '#lib/focus.ts';
	import SaveBar from './SaveBar.svelte';

	export interface ProjectValues {
		title: string;
		description: string;
		githubUrl: string;
		icon: string;
		iconSvg: string | null;
		published: boolean;
		repoId?: number | null;
	}

	interface Props {
		title: string;
		subtitle: string;
		values: ProjectValues;
		errors?: Record<string, string>;
		saveLabel?: string;
		/** Where to go after saving. */
		next?: string;
		cancelHref?: string;
		/** An existing project: only what you changed is sent, so another tab's changes stay. */
		editing?: boolean;
		extraActions?: Snippet;
	}
	let {
		title,
		subtitle,
		values: initial,
		errors = {},
		saveLabel = 'Save project',
		next = '/admin/projects',
		cancelHref = '/admin/projects',
		editing = false,
		extraActions
	}: Props = $props();

	// A GitHub link shows without https://, which is added again when it's saved.
	let v = $state(
		untrack(() => ({
			...initial,
			githubUrl: isGithubUrl(initial.githubUrl) ? initial.githubUrl.replace(/^https?:\/\/(www\.)?/i, '') : initial.githubUrl
		}))
	);
	const pick = () => ({ title: v.title, description: v.description, githubUrl: v.githubUrl, icon: v.icon, published: v.published });
	let saved = $state(untrack(pick));
	const dirty = $derived(JSON.stringify(pick()) !== JSON.stringify(saved));
	// Imported projects keep their GitHub link; a project added by hand links to its website.
	const github = untrack(() => !!initial.repoId || isGithubUrl(initial.githubUrl));
	let fieldErrors = $state<Record<string, string>>(untrack(() => errors));
	let iconLabel = $state(untrack(() => labelFor(initial.icon)));
	let saving = $state(false);
	const tooLong = $derived(v.title.length > 80 || v.description.length > 120);
	let picker = $state(false);
	let uploading = $state(false);
	let iconError = $state<string | null>(null);
	let fileInput: HTMLInputElement;

	function labelFor(ref: string) {
		if (!ref) return 'No icon yet';
		if (ref.startsWith('file:')) return 'Your upload';
		const name = ref.split(':')[1] ?? '';
		return name.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
	}

	async function upload() {
		const file = fileInput.files?.[0];
		fileInput.value = '';
		if (!file) return;
		iconError = null;
		if (file.size > 512 * 1024) return (iconError = 'The icon must be 512 KB or smaller.');
		uploading = true;
		const body = new FormData();
		body.set('file', file);
		const res = await api<{ icon: string }>('/admin/api/files', 'POST', body);
		uploading = false;
		if (!res.ok) return (iconError = res.message);
		v.icon = res.data.icon;
		v.iconSvg = null;
		iconLabel = 'Your upload';
	}
</script>

<UnsavedGuard {dirty} />

<form
	method="POST"
	class="page"
	use:enhance={({ formData }) => {
		saving = true;
		if (editing) onlyChanged(formData, pick(), saved);
		return async ({ result }) => {
			saving = false;
			if (result.type === 'success' || (result.type === 'redirect' && !signedOut(result))) {
				saved = pick();
				toast('Project saved');
				await goto(result.type === 'redirect' ? result.location : next, { invalidateAll: true });
			} else if (result.type === 'failure') {
				fieldErrors = (result.data?.errors as Record<string, string>) ?? {};
				toast('Check the fields marked in red.', 'error');
				showFirstError();
			} else if (result.type === 'error' && result.status === 404) {
				toast("This project was deleted, so it can't be saved. Your text is still here.", 'error');
			} else {
				toast(problem(result), 'error');
			}
		};
	}}
>
	<PageHeader {title} {subtitle}>
		{#snippet actions()}
			<div class="hide-phone actions">
				{@render extraActions?.()}
				<Button href={cancelHref}>Cancel</Button>
				<Button type="submit" variant="primary" loading={saving} disabled={tooLong}>
					{#if !saving}<Save size={16} />{/if}
					{saving ? 'Saving...' : saveLabel}
				</Button>
			</div>
		{/snippet}
	</PageHeader>

	<input type="hidden" name="linkKind" value={github ? 'github' : 'website'} />

	<input type="hidden" name="icon" value={v.icon} />
	{#if v.repoId}<input type="hidden" name="repoId" value={v.repoId} />{/if}

	<!-- Saving leaves this page, so the fields wait until it's done. -->
	<div class="layout" inert={saving}>
		<Card title="Details" description="What people see on the project card." gap={20}>
			<div class="row2">
				<TextField
					label="Title"
					name="title"
					limit={80}
					quietLimit
					placeholder="Project name"
					bind:value={v.title}
					error={fieldErrors.title}
					oninput={() => delete fieldErrors.title}
				/>
				<TextField
					label={github ? 'GitHub link' : 'Website link'}
					name="githubUrl"
					inputmode="url"
					autocapitalize="off"
					spellcheck="false"
					placeholder={github ? 'github.com/' : 'https://your-project.com'}
					bind:value={v.githubUrl}
					error={fieldErrors.githubUrl}
					oninput={() => delete fieldErrors.githubUrl}
				/>
			</div>
			<TextField
				label="Short description"
				name="description"
				multiline
				limit={120}
				overText="Too long for the card. Shorten it to 120 characters to save."
				placeholder="One or two sentences for the project card."
				bind:value={v.description}
				error={fieldErrors.description && v.description.length <= 120 ? fieldErrors.description : null}
				oninput={() => delete fieldErrors.description}
				helper="Shown on the card, up to two lines."
			/>
		</Card>

		<div class="side">
			<Card title="Icon" description="Shown next to the project name.">
				<div class="icon-row">
					{#if v.icon}
						<IconTile icon={v.icon} svg={v.iconSvg} size={48} iconSize={28} />
					{:else}
						<span class="no-icon" class:dashed={!!initial.repoId}><ImageIcon size={24} /></span>
					{/if}
					<div class="icon-text">
						<span class="t-small-medium">{iconLabel}</span>
						<span class="t-caption muted">{initial.repoId && !v.icon ? 'Pick one of' : 'From'} 329 colored icons, or upload your own.</span>
					</div>
				</div>
				<div class="icon-actions">
					<div class="anchor">
						<Button block onclick={() => (picker = !picker)} aria-expanded={picker}>
							<Search size={16} /> Choose icon
						</Button>
						{#if picker}
							<IconPicker
								selected={v.icon}
								onpick={(ref, svg, label) => {
									v.icon = ref;
									v.iconSvg = svg;
									iconLabel = label;
									iconError = null;
									picker = false;
								}}
								onclose={() => (picker = false)}
							/>
						{/if}
					</div>
					<Button block loading={uploading} onclick={() => fileInput.click()}>
						{#if !uploading}<Upload size={16} />{/if} Upload
					</Button>
					<input bind:this={fileInput} type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" hidden onchange={upload} />
				</div>
				{#if iconError}<p class="icon-error t-caption" role="alert">{iconError}</p>{/if}
			</Card>

			<Card title="Publish">
				<Toggle name="published" label="Show on site" description="People can see this project." bind:checked={v.published} />
			</Card>
		</div>
	</div>

	<SaveBar>
		{@render extraActions?.()}
		<Button href={cancelHref}>Cancel</Button>
		<Button type="submit" variant="primary" loading={saving} disabled={tooLong}>
			{#if !saving}<Save size={16} />{/if}
			{saving ? 'Saving...' : saveLabel}
		</Button>
	</SaveBar>
</form>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	.layout {
		display: grid;
		/* The side column never grows past 360px, so the fields get the extra room. */
		grid-template-columns: minmax(0, 1fr) min(360px, 36%);
		gap: 16px;
		align-items: start;
	}
	.actions {
		display: flex;
		gap: 12px;
		flex-wrap: wrap;
	}
	.row2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px 16px;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.icon-row {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.icon-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.no-icon {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		flex: none;
		border: 1px solid var(--border-default);
		border-radius: 10px;
		background: var(--bg-subtle);
		color: var(--text-muted);
	}
	.no-icon :global(svg) {
		opacity: 0.7;
	}
	.no-icon.dashed {
		border: 1px dashed var(--border-strong);
	}
	/* The icon list lines up with the right edge of the buttons, so it stays on the screen. */
	.icon-actions {
		position: relative;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
	}
	.icon-error {
		margin: 0;
		color: var(--danger-text);
	}
	/* Beside the sidebar, two columns get too narrow below this width. */
	@media (max-width: 1260px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.anchor :global(.picker) {
			left: 0;
			right: auto;
		}
	}
	@media (max-width: 760px) {
		.row2 {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The icon list opens in the middle of the screen, at full width. */
		.anchor :global(.picker) {
			position: fixed;
			inset: 0 16px;
			width: auto;
			height: max-content;
			margin: auto;
			z-index: 60;
		}
	}
</style>
