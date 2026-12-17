<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { untrack, type Snippet } from 'svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Upload from '#lib/components/icons/Upload.svelte';
	import Search from '#lib/components/icons/Search.svelte';
	import PageHeader from './PageHeader.svelte';
	import IconPicker from './IconPicker.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import Toggle from '#lib/components/ui/Toggle.svelte';
	import IconTile from '#lib/components/ui/IconTile.svelte';
	import { toast } from '#lib/toast.svelte.ts';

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
		extraActions
	}: Props = $props();

	let v = $state(untrack(() => ({ ...initial })));
	let fieldErrors = $state<Record<string, string>>(untrack(() => errors));
	let iconLabel = $state(untrack(() => labelFor(initial.icon)));
	let saving = $state(false);
	let picker = $state(false);
	let uploading = $state(false);
	let fileInput: HTMLInputElement;

	function labelFor(ref: string) {
		if (ref.startsWith('file:')) return 'Your upload';
		const name = ref.split(':')[1] ?? '';
		return name.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
	}

	async function upload() {
		const file = fileInput.files?.[0];
		fileInput.value = '';
		if (!file) return;
		if (file.size > 512 * 1024) return toast('The icon must be 512 KB or smaller.', 'error');
		uploading = true;
		const body = new FormData();
		body.set('file', file);
		const res = await fetch('/admin/api/files', { method: 'POST', body });
		const data = await res.json().catch(() => ({}));
		uploading = false;
		if (!res.ok) return toast(data.message ?? 'Could not upload the icon.', 'error');
		v.icon = data.icon;
		v.iconSvg = null;
		iconLabel = 'Your upload';
	}
</script>

<form
	method="POST"
	class="page"
	use:enhance={() => {
		saving = true;
		return async ({ result }) => {
			saving = false;
			if (result.type === 'success' || result.type === 'redirect') {
				toast('Project saved. Your site is updated.');
				await goto(result.type === 'redirect' ? result.location : next, { invalidateAll: true });
			} else if (result.type === 'failure') {
				fieldErrors = (result.data?.errors as Record<string, string>) ?? {};
				toast('Check the fields marked in red.', 'error');
			} else {
				toast('Something went wrong. Try again.', 'error');
			}
		};
	}}
>
	<PageHeader {title} {subtitle}>
		{#snippet actions()}
			{@render extraActions?.()}
			<Button href={cancelHref}>Cancel</Button>
			<Button type="submit" variant="primary" loading={saving}>
				{#if !saving}<Save size={16} />{/if}
				{saving ? 'Saving...' : saveLabel}
			</Button>
		{/snippet}
	</PageHeader>

	<input type="hidden" name="icon" value={v.icon} />
	{#if v.repoId}<input type="hidden" name="repoId" value={v.repoId} />{/if}

	<div class="layout">
		<Card title="Details" description="What people see on the project card.">
			<div class="row2">
				<TextField
					label="Title"
					name="title"
					bind:value={v.title}
					error={fieldErrors.title}
					oninput={() => delete fieldErrors.title}
				/>
				<TextField
					label="GitHub link"
					name="githubUrl"
					type="url"
					placeholder="https://github.com/"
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
				bind:value={v.description}
				error={fieldErrors.description && v.description.length <= 120 ? fieldErrors.description : null}
				helper="Shown on the card, up to two lines."
			/>
		</Card>

		<div class="side">
			<Card title="Icon" description="Shown next to the project name.">
				<div class="icon-row">
					<IconTile icon={v.icon} svg={v.iconSvg} size={48} iconSize={24} />
					<div class="icon-text">
						<span class="t-small-medium">{iconLabel}</span>
						<span class="t-caption muted">From 329 colored icons, or upload your own.</span>
					</div>
				</div>
				<div class="icon-actions">
					<div class="anchor">
						<Button size="sm" onclick={() => (picker = !picker)} aria-expanded={picker}>
							<Search size={16} /> Choose icon
						</Button>
						{#if picker}
							<IconPicker
								selected={v.icon}
								onpick={(ref, svg, label) => {
									v.icon = ref;
									v.iconSvg = svg;
									iconLabel = label;
									picker = false;
								}}
								onclose={() => (picker = false)}
							/>
						{/if}
					</div>
					<Button size="sm" loading={uploading} onclick={() => fileInput.click()}>
						{#if !uploading}<Upload size={16} />{/if} Upload
					</Button>
					<input bind:this={fileInput} type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" hidden onchange={upload} />
				</div>
			</Card>

			<Card title="Publish">
				<Toggle name="published" label="Show on site" description="People can see this project." bind:checked={v.published} />
			</Card>
		</div>
	</div>
</form>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.layout {
		display: grid;
		/* Side column stays at the Figma width (360px) on wide screens. */
		grid-template-columns: minmax(0, 1fr) min(360px, 36%);
		gap: 16px;
		align-items: start;
	}
	.row2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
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
	.icon-actions {
		display: flex;
		gap: 8px;
	}
	.anchor {
		position: relative;
	}
	.anchor :global(.picker) {
		left: 0;
		right: auto;
	}
	@media (max-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 560px) {
		.row2 {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
