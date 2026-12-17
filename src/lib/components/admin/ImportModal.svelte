<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import RefreshCw from '#lib/components/icons/Refresh.svelte';
	import Download from '#lib/components/icons/Download.svelte';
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

	const available = $derived(repos.filter((r) => !r.imported));
	const allSelected = $derived(available.length > 0 && selected.length === available.length);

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
	{onclose}
>
	<div class="bar">
		<span class="who t-small">
			<Github size={16} />
			{#if username}Connected as <strong>@{username}</strong>{:else}GitHub{/if}
		</span>
		<Button size="sm" onclick={() => load(true)} disabled={loading}>
			<RefreshCw size={14} class={loading ? 'spin' : ''} /> Refresh
		</Button>
	</div>

	<div class="table">
		<div class="thead">
			<label class="check">
				<input
					type="checkbox"
					checked={allSelected}
					disabled={!available.length}
					onchange={() => (selected = allSelected ? [] : available.map((r) => r.id))}
					aria-label="Select all repositories"
				/>
			</label>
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
						</span>
						<span class="repo">
							<span class="name-line">
								<span class="name">{r.name}</span>
								{#if r.imported}<StatusBadge tone="neutral">Imported</StatusBadge>{/if}
							</span>
							<span class="desc">{r.description || 'No description'}</span>
						</span>
						<span class="lang t-small secondary">
							{#if r.language}
								<span class="dot" style:background={r.languageColor}></span>{r.language}
							{:else}
								<span class="muted">None</span>
							{/if}
						</span>
						<span class="t-small secondary">{formatDate(r.updatedAt, page.data.timeZone)}</span>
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
			<Download size={16} /> Import selected{selected.length ? ` (${selected.length})` : ''}
		</Button>
	{/snippet}
</Modal>

<style>
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 12px;
		border-radius: 10px;
		background: var(--bg-subtle);
	}
	.who {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--text-secondary);
	}
	.who strong {
		color: var(--text-primary);
		font-weight: 500;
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
		grid-template-columns: 32px minmax(0, 1fr) 130px 110px;
		align-items: center;
		gap: 12px;
		padding: 0 12px;
	}
	.thead {
		height: 38px;
		background: var(--bg-subtle);
		border-bottom: 1px solid var(--border-default);
		font-size: 12px;
		font-weight: 500;
		color: var(--text-muted);
	}
	.tbody {
		max-height: 320px;
		overflow-y: auto;
	}
	.row {
		min-height: 60px;
		padding-top: 10px;
		padding-bottom: 10px;
		border-bottom: 1px solid var(--border-default);
		cursor: pointer;
		transition: background-color 0.12s ease;
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row:hover {
		background: color-mix(in srgb, var(--bg-subtle) 55%, transparent);
	}
	.row.done {
		cursor: default;
	}
	.row.done .name,
	.row.done .desc {
		opacity: 0.6;
	}
	.check {
		display: inline-flex;
		justify-content: center;
	}
	input[type='checkbox'] {
		width: 16px;
		height: 16px;
		accent-color: var(--accent);
		cursor: pointer;
	}
	input[type='checkbox']:disabled {
		cursor: not-allowed;
	}
	.repo {
		display: flex;
		flex-direction: column;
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
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.desc {
		font-size: 12px;
		line-height: 1.5;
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
		width: 10px;
		height: 10px;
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
	@media (max-width: 640px) {
		.thead,
		.row {
			grid-template-columns: 28px minmax(0, 1fr) 90px;
		}
		.thead span:last-child,
		.row > span:last-child {
			display: none;
		}
	}
</style>
