<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import RefreshCw from '#lib/components/icons/Refresh.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Github from '#lib/components/icons/Github.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Spinner from '#lib/components/ui/Spinner.svelte';
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import { api } from '#lib/actions.ts';
	import { formatDate } from '#lib/format.ts';
	import { page } from '$app/state';

	interface Repo {
		id: number;
		name: string;
		description: string;
		htmlUrl: string;
		language: string | null;
		languageColor: string | null;
		updatedAt: string;
		imported: boolean;
	}

	let { onclose }: { onclose: () => void } = $props();

	let username = $state('');
	let repos = $state<Repo[]>([]);
	let loading = $state(true);
	let message = $state('');
	let selected = $state<number[]>([]);

	async function load(refresh = false) {
		loading = true;
		message = '';
		const res = await api<{ username: string; repos: Repo[]; message?: string }>(
			`/admin/api/github/repos${refresh ? '?refresh=1' : ''}`,
			'GET'
		);
		loading = false;
		if (!res.ok) {
			message = res.message;
			return;
		}
		username = res.data.username;
		repos = res.data.repos;
		selected = selected.filter((id) => repos.some((r) => r.id === id && !r.imported));
	}

	onMount(() => load());

	function toggle(id: number) {
		selected = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
	}

	function importSelected() {
		// Keep GitHub's order (newest first) for the review steps.
		const ids = repos.filter((r) => selected.includes(r.id)).map((r) => r.id);
		onclose();
		goto(`/admin/projects/new?repos=${ids.join(',')}`);
	}
</script>

<Modal
	title="Import from GitHub"
	description="Pick repositories to add as projects. The title, description, and GitHub link are filled in for you."
	width={680}
	large
	{onclose}
>
	<div class="bar">
		<Github size={20} />
		<span class="who t-small-medium">{#if username}Connected as @{username}{:else}GitHub{/if}</span>
		<Button variant="ghost" onclick={() => load(true)} disabled={loading}>
			<RefreshCw size={16} class={loading ? 'spin' : ''} /> Refresh
		</Button>
	</div>

	<div class="table">
		<div class="thead">
			<span></span>
			<span>Repository</span>
			<span>Language</span>
			<span>Updated</span>
		</div>
		<div class="tbody">
			{#if loading && !repos.length}
				<div class="state"><Spinner /> <span class="t-small muted">Loading your repositories...</span></div>
			{:else if message}
				<div class="state t-small danger">{message}</div>
			{:else if !repos.length}
				<div class="state t-small muted">No public repositories to import.</div>
			{:else}
				{#each repos as r (r.id)}
					<label class="row" class:done={r.imported}>
						<span class="check">
							<input
								type="checkbox"
								checked={r.imported || selected.includes(r.id)}
								disabled={r.imported}
								onchange={() => toggle(r.id)}
							/>
							<span class="box" aria-hidden="true"><Check size={12} /></span>
						</span>
						<span class="repo">
							<span class="name-line">
								<span class="name">{r.name}</span>
								{#if r.imported}<StatusBadge tone="neutral">Imported</StatusBadge>{/if}
							</span>
							<span class="desc">{r.description || 'No description'}</span>
						</span>
						<span class="lang t-caption secondary">
							{#if r.language}
								<span class="dot" style:background={r.languageColor}></span>{r.language}
							{:else}
								<span class="muted">None</span>
							{/if}
						</span>
						<span class="updated t-caption secondary">{formatDate(r.updatedAt, page.data.timeZone)}</span>
					</label>
				{/each}
			{/if}
		</div>
	</div>

	<p class="note t-caption muted">
		Only your public repositories are shown. Forks, archived or empty repos, and your profile README are hidden.
	</p>

	{#snippet footer()}
		<Button onclick={onclose}>Cancel</Button>
		<Button variant="primary" disabled={!selected.length} onclick={importSelected}>
			<Github size={16} /> Import selected
		</Button>
	{/snippet}
</Modal>

<style>
	.bar {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 12px;
		border-radius: 8px;
		background: var(--bg-subtle);
	}
	.bar > :global(svg) {
		flex: none;
	}
	.who {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
		text-wrap: pretty;
	}
	.bar :global(.spin) {
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	.table {
		border: 1px solid var(--border-default);
		border-radius: 10px;
		overflow: hidden;
	}
	.thead,
	.row {
		display: grid;
		grid-template-columns: 18px minmax(0, 1fr) 110px 96px;
		align-items: center;
		gap: 12px;
		padding: 0 16px;
	}
	.thead {
		height: 37px;
		background: var(--bg-subtle);
		border-bottom: 1px solid var(--border-default);
		font-size: 12px;
		font-weight: 500;
		color: var(--text-muted);
	}
	.tbody {
		max-height: max(200px, min(340px, 44vh));
		overflow-y: auto;
	}
	.row {
		position: relative;
		padding-top: 12px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--border-default);
		cursor: pointer;
		transition: background-color 0.12s ease;
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row:not(.done):hover {
		background: color-mix(in srgb, var(--bg-subtle) 55%, transparent);
	}
	.row.done {
		cursor: default;
	}
	/* The real checkbox stays in place for keyboards and screen readers, under the drawn one. */
	.check {
		position: relative;
		display: inline-flex;
		width: 18px;
		height: 18px;
	}
	input[type='checkbox'] {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	.box {
		display: grid;
		place-items: center;
		width: 18px;
		height: 18px;
		border-radius: 5px;
		border: 1px solid var(--border-strong);
		background: var(--bg-surface);
		color: transparent;
		pointer-events: none;
	}
	input:checked + .box {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--accent-on);
	}
	input:disabled + .box {
		opacity: 0.4;
	}
	input:focus-visible + .box {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.repo {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.name-line {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}
	.name {
		font-size: 13px;
		font-weight: 500;
		line-height: 17px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.desc {
		font-size: 12px;
		line-height: 16px;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.lang {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
		white-space: nowrap;
	}
	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex: none;
	}
	.state {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 36px 16px;
		text-align: center;
	}
	.danger {
		color: var(--danger-text);
	}
	/* On phones only the name and description fit, without the header row. */
	@media (max-width: 640px) {
		.thead,
		.lang,
		.updated {
			display: none;
		}
		.row {
			grid-template-columns: 18px minmax(0, 1fr);
		}
	}
</style>
